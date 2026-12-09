import { expect, test } from '@playwright/test';
import { mockApi } from './fixtures.mjs';

test('falha de PDF permite tentar novamente e não baixa JSON como arquivo', async ({ page }) => {
    let calls = 0;
    await mockApi(page, async (route, path) => {
        if (path !== '/work_orders/1/pdf') return false;
        calls++;
        if (calls === 1) await route.fulfill({ status: 500, json: { success: false, message: 'Falha' } });
        else await route.fulfill({ status: 200, json: { success: false, message: 'Não é um PDF' } });
        return true;
    });
    const downloads = [];
    page.on('download', file => downloads.push(file));
    await page.goto('/work-orders/1/details');
    const button = page.getByRole('button', { name: 'Exportar PDF' });
    await button.click();
    await expect(page.getByRole('alert')).toContainText('Não foi possível gerar o PDF');
    await expect(button).toBeEnabled();
    await button.click();
    await expect(page.getByRole('alert')).toContainText('Não foi possível gerar o PDF');
    expect(calls).toBe(2);
    expect(downloads).toHaveLength(0);
});

test('troca de sessão durante a geração descarta o download', async ({ page }) => {
    let release;
    let started;
    const waiting = new Promise(resolve => { release = resolve; });
    const requested = new Promise(resolve => { started = resolve; });
    await mockApi(page, async (route, path) => {
        if (path !== '/work_orders/1/pdf') return false;
        started();
        await waiting;
        await route.fulfill({ status: 200, contentType: 'application/pdf', body: '%PDF-1.4\nold account' });
        return true;
    });
    const downloads = [];
    page.on('download', file => downloads.push(file));
    await page.goto('/work-orders/1/details');
    await page.getByRole('button', { name: 'Exportar PDF' }).click();
    await requested;
    await expect(page.getByRole('button', { name: 'Gerando PDF…' })).toBeDisabled();
    await page.evaluate(() => localStorage.setItem('orbit_token', 'another-session'));
    const response = page.waitForResponse(res => res.url().endsWith('/work_orders/1/pdf'));
    release();
    await response;
    // Synchronize with the actual response interceptor and component unmount.
    await expect(page.getByRole('button', { name: 'Gerando PDF…' })).toHaveCount(0);
    expect(downloads).toHaveLength(0);
});

for (const quick of [false, true]) {
    test(`formato das fotos, seleção e recuperação de erro (${quick ? 'menu rápido' : 'detalhes'})`, async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        const requests = [];
        await mockApi(page, async (route, path) => {
            if (path === '/work_orders/1/attachments') {
                await route.fulfill({ json: { success: true, data: { items: [
                    { id: 11, filename: 'foto.png', media_type: 'image/png', size: 100, is_image: true },
                    { id: 12, filename: 'documento.pdf', media_type: 'application/pdf', size: 100, is_image: false },
                ], can_delete: true, max_files: 30, total_bytes: 200 } } });
                return true;
            }
            if (path.endsWith('/attachments/11/content')) {
                await route.fulfill({ status: 404 });
                return true;
            }
            if (path !== '/work_orders/1/pdf') return false;
            requests.push(new URL(route.request().url()).searchParams);
            if (requests.length === 2) await route.fulfill({ status: 409, json: { success: false } });
            else await route.fulfill({ contentType: 'application/pdf', body: '%PDF-1.4\ntest' });
            return true;
        });
        await page.goto(quick ? '/work-orders/tracking' : '/work-orders/1/details');
        if (quick) {
            await page.getByRole('button', { name: 'Abrir ações da ordem 1' }).click();
            await page.getByRole('dialog').getByRole('button', { name: 'Exportar PDF', exact: true }).click();
        }
        await page.getByRole('button', { name: quick ? 'Exportar PDF com fotos' : 'Incluir fotos no PDF', exact: true }).click();
        const compact = page.getByRole('radio', { name: /Fotos pequenas/ });
        const full = page.getByRole('radio', { name: /Uma foto por página/ });
        await expect(compact).toBeChecked();
        await expect(page.getByRole('checkbox', { name: 'Incluir documento.pdf' })).toHaveCount(0);
        const generate = page.getByRole('button', { name: 'Gerar PDF com fotos', exact: true });
        await expect(generate).toBeDisabled();
        await page.getByRole('checkbox', { name: 'Incluir foto.png', exact: true }).check();
        let downloaded = page.waitForEvent('download');
        await generate.click();
        await downloaded;
        expect(requests[0].get('photo_layout')).toBe('compact');
        expect(requests[0].getAll('photo_ids')).toEqual(['11']);
        await full.check();
        await generate.click();
        await expect(page.getByRole('alert')).toContainText('Uma foto selecionada está indisponível');
        await expect(full).toBeChecked();
        downloaded = page.waitForEvent('download');
        await generate.click();
        await downloaded;
        expect(requests[2].get('photo_layout')).toBe('full_page');
        await expect(page.getByText('PDF com fotos gerado.', { exact: true })).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });
}
