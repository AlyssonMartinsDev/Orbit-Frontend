import {test,expect} from '@playwright/test';
import {mockApi} from './fixtures.mjs';

async function setup(page,handler){
  await mockApi(page,async(route,path)=>{
    if(handler&&await handler(route,path))return true;
    let data;
    if(path==='/reminders/metadata')data={user_id:1,can_manage_team:true,team:[{id:1,name:'Admin teste'}]};
    else if(path==='/reminders/summary')data={due_count:0};
    else if(path==='/reminders')data={items:[],total:0,page:1,total_pages:1};
    else return false;
    await route.fulfill({json:{success:true,data}});return true;
  });
}

test('aviso consulta novamente durante uso sem concluir lembretes',async({page})=>{
  await page.clock.install();let due=false;const mutations=[];
  await setup(page,async(route,path)=>{
    if(route.request().method()!=='GET')mutations.push(path);
    if(path!=='/reminders')return false;
    const items=due?[{id:1,version:0,priority:'critical',title:'Contato pendente',due_at:'2020-01-01T12:00:00Z',status:'pending'}]:[];
    await route.fulfill({json:{success:true,data:{items,total:items.length,page:1,total_pages:1}}});return true;
  });
  await page.goto('/reminders');
  await expect(page.getByRole('heading',{name:'Lembretes',exact:true})).toBeVisible();
  await expect(page.getByRole('complementary',{name:'Avisos de lembretes'})).toHaveCount(0);
  due=true;await page.clock.runFor(61000);
  const card=page.getByRole('complementary',{name:'Avisos de lembretes'});
  await expect(card).toContainText('1 de 1');
  await expect(card.getByRole('button',{name:'Próximo lembrete'})).toBeDisabled();
  await expect(page.getByText('Confira seus contatos pendentes.')).toHaveCount(0);
  await card.getByRole('link',{name:'Ver lembretes'}).click();
  await expect(page.getByRole('combobox',{name:'Situação',exact:true})).toHaveValue('due');
  expect(mutations).toEqual([]);
});

test('erro ao salvar preserva formulário e chave de repetição',async({page})=>{
  const payloads=[];
  await setup(page,async(route,path)=>{
    if(path!=='/reminders'||route.request().method()!=='POST')return false;
    const data=route.request().postDataJSON();payloads.push(data);
    if(payloads.length===1)await route.fulfill({status:500,json:{success:false,message:'Falha simulada ao salvar'}});
    else await route.fulfill({json:{success:true,data:{...data,id:1,status:'pending',version:0}}});
    return true;
  });
  await page.goto('/reminders');await page.getByRole('button',{name:'Novo lembrete',exact:true}).click();
  const dialog=page.getByRole('dialog');await dialog.getByLabel('Título *',{exact:true}).fill('Retornar orçamento');
  await dialog.getByRole('button',{name:'Salvar lembrete'}).click();
  await expect(dialog.getByRole('alert')).toContainText('Falha simulada');
  await expect(dialog.getByLabel('Título *',{exact:true})).toHaveValue('Retornar orçamento');
  await dialog.getByRole('button',{name:'Salvar lembrete'}).click();await expect(dialog).toHaveCount(0);
  expect(payloads).toHaveLength(2);expect(payloads[0].request_id).toBe(payloads[1].request_id);
});

test('carrossel pausa avisos ocultos e respeita prioridades sem concluir',async({page})=>{
 await page.clock.install();const mutations=[];
 const items=['simple','attention','critical'].map((priority,i)=>({id:i+1,version:0,priority,title:`Aviso ${priority}`,description:'Contato pendente',due_at:'2020-01-01T12:00:00Z',status:'pending'}));
 await setup(page,async(route,path)=>{
  if(route.request().method()!=='GET')mutations.push(path);
  const data=path==='/reminders'?{items,total:3,page:1,total_pages:1}:path==='/reminders/summary'?{due_count:3}:null;
  if(!data)return false;await route.fulfill({json:{success:true,data}});return true;
 });
 await page.goto('/reminders');const card=page.getByRole('complementary',{name:'Avisos de lembretes'});
 await expect(card).toContainText('1 de 3');await page.setViewportSize({width:390,height:844});await page.screenshot({path:'test-results/reminder-carousel-mobile.png'});await page.setViewportSize({width:1280,height:900});
 const boxes=await page.locator('article').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y};}));
 expect(boxes[0].y).toBe(boxes[1].y);expect(boxes[1].x).toBeGreaterThan(boxes[0].x);expect(boxes[2].y).toBeGreaterThan(boxes[0].y);
 await page.clock.runFor(10000);
 await card.getByRole('button',{name:'Próximo lembrete'}).click();await expect(card).toContainText('2 de 3');
 await card.press('ArrowRight');await expect(card).toContainText('3 de 3');
 await page.mouse.move(0,0);await page.locator('body').click({position:{x:2,y:400}});await page.clock.runFor(45000);await expect(card).toContainText('Aviso critical');
 await card.getByRole('button',{name:'Fechar aviso'}).click();await page.mouse.move(0,0);await page.locator('body').click({position:{x:2,y:400}});
 await expect(card).toContainText('Aviso attention');await page.clock.runFor(29000);await expect(card).toContainText('Aviso attention');await page.clock.runFor(1500);
 await expect(card).toContainText('Aviso simple');await page.clock.runFor(6000);await expect(card).toHaveCount(0);
 await page.clock.runFor(61000);await expect(card).toHaveCount(0);expect(mutations).toEqual([]);
});


test('admin inicia com equipe e cancelamento do aviso exige confirmação',async({page})=>{
 let canceled=false;let calls=0;const scopes=[];
 const item={id:77,version:0,priority:'critical',title:'Retorno confirmado',due_at:'2020-01-01T12:00:00Z',status:'pending'};
 await setup(page,async(route,path)=>{
  if(path==='/reminders/77/cancel'){calls++;canceled=true;await route.fulfill({json:{success:true,data:{...item,status:'canceled'}}});return true;}
  if(path!=='/reminders')return false;
  scopes.push(new URL(route.request().url()).searchParams.get('scope'));
  await route.fulfill({json:{success:true,data:{items:canceled?[]:[item],total:canceled?0:1,page:1,total_pages:1}}});return true;
 });
 await page.goto('/reminders');await expect(page.getByLabel('Visibilidade',{exact:true})).toHaveValue('all');
 await expect.poll(()=>scopes.includes('all')).toBe(true);
 await page.getByLabel('Visibilidade',{exact:true}).selectOption('mine');await expect(page.getByLabel('Visibilidade',{exact:true})).toHaveValue('mine');
 const card=page.getByRole('complementary',{name:'Avisos de lembretes'});
 await card.getByRole('button',{name:'Cancelar lembrete',exact:true}).click();
 const dialog=page.getByRole('dialog');await expect(dialog).toContainText('O registro será mantido');expect(calls).toBe(0);
 await dialog.getByRole('button',{name:'Confirmar',exact:true}).click();
 await expect(dialog).toHaveCount(0);await expect(card).toHaveCount(0);expect(calls).toBe(1);
});
