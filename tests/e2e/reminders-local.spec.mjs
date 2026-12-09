import {test,expect} from '@playwright/test';

async function login(page,request,email='admin@orbit.example'){
  const response=await request.post('http://127.0.0.1:8030/auth/login',{data:{email,password:'OrbitLocal!2026'}});
  expect(response.ok()).toBeTruthy();
  const body=await response.json();
  const token=body.data.access_token;
  await page.addInitScript(token=>localStorage.setItem('orbit_token',token),token);
}

test('criar, editar, avisar, adiar e concluir no backend local real',async({page,request})=>{
  await login(page,request);
  await page.setViewportSize({width:390,height:844});
  await page.goto('/reminders');
  await page.getByRole('button',{name:'Novo lembrete',exact:true}).click();
  const dialog=page.getByRole('dialog');
  const title=`Retorno local ${Date.now()}`;
  await dialog.getByLabel('Título *',{exact:true}).fill(title);
  await dialog.getByLabel('Descrição',{exact:true}).fill('Cliente pediu contato sobre revisão.');
  await dialog.getByLabel('Data e horário *',{exact:true}).fill('2020-01-01T12:00');
  await dialog.getByLabel('Nome do contato',{exact:true}).fill('Contato demonstração');
  await dialog.getByLabel('Telefone / WhatsApp',{exact:true}).fill('11999999999');
  await dialog.getByRole('button',{name:'Salvar lembrete'}).click();
  await expect(dialog).toHaveCount(0);
  const card=page.locator('article').filter({has:page.getByRole('heading',{name:title,exact:true})});
  await expect(card).toBeVisible();
  await expect(page.getByRole('complementary',{name:'Avisos de lembretes'})).toBeVisible();
  await expect(card.getByRole('link',{name:'Abrir WhatsApp'})).toHaveAttribute('href','https://wa.me/5511999999999');
  await card.getByRole('button',{name:'Editar',exact:true}).click();
  await dialog.getByLabel('Descrição',{exact:true}).fill('Contato ainda pendente.');
  await dialog.getByRole('button',{name:'Salvar lembrete'}).click();
  await expect(card).toContainText('Contato ainda pendente.');
  await card.getByRole('button',{name:'Adiar',exact:true}).click();
  await dialog.getByLabel('Novo horário *',{exact:true}).fill('2030-12-20T15:00');
  await dialog.getByRole('button',{name:'Confirmar',exact:true}).click();
  await expect(card.getByText('Vencido',{exact:true})).toHaveCount(0);
  await page.screenshot({path:'test-results/reminders-mobile.png',fullPage:true});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  await card.getByRole('button',{name:'Concluir',exact:true}).click();
  await dialog.getByRole('button',{name:'Confirmar',exact:true}).click();
  await page.getByLabel('Situação',{exact:true}).selectOption('completed');
  await expect(card).toContainText('Concluído em');
  await expect(card.getByRole('button',{name:'Concluir',exact:true})).toHaveCount(0);
});

test('cliente cadastrado, atribuição, usuário restrito e cancelamento',async({page,request,browser})=>{
  await login(page,request);
  await page.goto('/reminders');
  await page.getByRole('button',{name:'Novo lembrete',exact:true}).click();
  const dialog=page.getByRole('dialog');const title=`Equipe local ${Date.now()}`;
  await dialog.getByLabel('Título *',{exact:true}).fill(title);
  await dialog.getByLabel('Data e horário *',{exact:true}).fill('2020-01-01T12:00');
  await dialog.getByLabel('Responsável *',{exact:true}).selectOption({label:'Usuário Demo'});
  await dialog.getByLabel('Vincular cliente cadastrado').check();
  await dialog.getByLabel('Cliente *',{exact:true}).selectOption({index:1});
  await dialog.getByRole('button',{name:'Salvar lembrete'}).click();
  await expect(dialog).toHaveCount(0);
  await page.getByLabel('Visibilidade',{exact:true}).selectOption('all');
  await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible();
  const context=await browser.newContext();const other=await context.newPage();
  await login(other,request,'usuario@orbit.example');await other.goto('/reminders?bucket=due');
  await expect(other.getByRole('option',{name:'Toda a equipe'})).toHaveCount(0);
  const card=other.locator('article').filter({has:other.getByRole('heading',{name:title,exact:true})});
  await expect(card).toContainText('Cliente de demonstração');
  await card.getByRole('button',{name:'Cancelar lembrete',exact:true}).click();
  await other.getByRole('dialog').getByRole('button',{name:'Confirmar',exact:true}).click();
  await other.getByLabel('Situação',{exact:true}).selectOption('canceled');
  await expect(card).toBeVisible();await context.close();
});
