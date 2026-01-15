import { test, expect, APIRequestContext } from '@playwright/test';

const REPO = 'APITests';
const USER = 'Abraham-Buenrostro-Cruces';

// El contexto de la solicitud es reutilizado por todas las pruebas en el archivo.
let apiContext: APIRequestContext;

test.beforeAll(async ({ playwright }) => {
    apiContext = await playwright.request.newContext({
        // Todos los requests que enviamos van a este endpoint.
        baseURL: 'https://api.github.com',
        extraHTTPHeaders: {
            // Configuramos este Header como nos dicen en la docu de GitHub.
            'Accept': 'application/vnd.github.v3+json',
            // Agregamos el token de autorización a todos los requests.
            // Acá ponemos el token que generamos en GitHub.
            'Authorization': `token ${process.env.API_TOKEN}`,
        },
    });
});

test.afterAll(async ({ }) => {
    // Nos deshacemos de todas las respuestas al final.
    await apiContext.dispose();
});

test('El último issue creado es el primero en la lista', async ({ page }) => {
    const newIssue = await apiContext.post(`/repos/${USER}/${REPO}/issues`, {
        data: {
            title: '[Feature] Que el framework me planche la ropa',
        }
    });
    await new Promise(resolve => setTimeout(resolve, 5000));
    expect(newIssue.ok()).toBeTruthy();

    await page.goto(`https://github.com/${USER}/${REPO}/issues`);
    

    // Esperar a que la página cargue completamente
    await page.waitForLoadState('networkidle');
    
    // Debug: Tomar screenshot para ver qué hay en la página
    await page.screenshot({ path: 'debug-issues-page.png', fullPage: true });
    
    // Intentar diferentes selectores comunes en GitHub
    // Opción 1: Por el ID del issue
    const issueLink = page.locator('#issue_1_link');
    
    // Opción 2: Por clase y texto
    // const issueLink = page.getByRole('link', { name: '[Feature] Que el framework me planche la ropa' });
    
    // Opción 3: Selector más general
    // const issueLink = page.locator('[data-hovercard-type="issue"]').first();
    
    await expect(issueLink).toBeVisible({ timeout: 10000 });
    await expect(issueLink).toContainText('[Feature] Que el framework me planche la ropa');
});