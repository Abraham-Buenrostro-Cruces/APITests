import {test, expect} from '@playwright/test'
import { title } from 'node:process'

const REPO = 'NewAPITests'
const USER = 'Abraham-Buenrostro-Cruces'

test.beforeAll(async ({ request }) => {
    const response = await request.post('user/repos',{
        data: {
            name: REPO,
        }
    });
    expect(response.ok()).toBeTruthy();
})


test('Se puede crear un Issue en el repositorio de github', async ({ request }) => {
    // Debug: verificar que el token existe
    console.log('API_TOKEN existe:', !!process.env.API_TOKEN);
    console.log('Token primeros caracteres:', process.env.API_TOKEN?.substring(0, 10));
    const newIssue = await request.post(`/repos/${USER}/${REPO}/issues`, {
        data: {
            title: '[Bug] reporte 1',
            body: 'Descripcion del bug'
        }
    });

      // Debug: ver la respuesta completa
    console.log('Status:', newIssue.status());
    console.log('Response:', await newIssue.text());
    
    expect(newIssue.status()).toBe(201);

    await new Promise(resolve => setTimeout(resolve, 5000));
    const issues = await request.get(`/repos/${USER}/${REPO}/issues`);
    expect(await issues.json()).toContainEqual(expect.objectContaining({
        title: '[Bug] reporte 1',
        body: 'Descripcion del bug'
    }));
})

test('Puedo crear un bug en el repo', async ({ request }) => {
    const newIssue = await request.post(`/repos/${USER}/${REPO}/issues`, {
        data: {
            title: '[Bug] Reporte 2',
            body: 'Reporte 2!',
        }
    });
    expect(newIssue.ok()).toBeTruthy();

    const issues = await request.get(`/repos/${USER}/${REPO}/issues`);
    expect(issues.ok()).toBeTruthy();
    expect(await issues.json()).toContainEqual(expect.objectContaining({
        title: '[Bug] Reporte 2',
        body: 'Reporte 2!'
    }));
});

test('Puedo crear un feature request', async ({ request }) => {
    const newIssue = await request.post(`/repos/${USER}/${REPO}/issues`, {
        data: {
            title: '[Feature] Quiero que haga helados',
            body: 'Nuevo feature request',
        }
    });
    expect(newIssue.ok()).toBeTruthy();

    const issues = await request.get(`/repos/${USER}/${REPO}/issues`);
    expect(issues.ok()).toBeTruthy();
    expect(await issues.json()).toContainEqual(expect.objectContaining({
        title: '[Feature] Quiero que haga helados',
        body: 'Nuevo feature request'
    }));
});


test.afterAll(async ({ request }) => {
    const response = await request.delete(`/repos/${USER}/${REPO}`);
    expect(response.ok()).toBeTruthy();
})
