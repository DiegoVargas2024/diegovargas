/**
 * =============================================================================
 * ARCHIVO: functions/api.js
 * -----------------------------------------------------------------------------
 * Dónde guardarlo:
 *   Crea una carpeta llamada "functions" junto a tu index.html y guarda este
 *   archivo adentro con el nombre exacto: api.js
 *
 * Qué hace:
 *   Cloudflare Pages lo convierte automáticamente en la ruta "/api".
 *   Recibe la pregunta desde tu index.html, agrega tu clave secreta
 *   GEMINI_API_KEY desde Cloudflare y devuelve la respuesta de Gemini.
 * =============================================================================
 */

export async function onRequestPost(context) {
    const { request, env } = context;

    // 1. Leer la clave secreta configurada en Cloudflare Pages
    //    (Settings -> Variables and Secrets -> GEMINI_API_KEY)
    const apiKey = env.GEMINI_API_KEY;

    if (!apiKey) {
        return new Response(
            JSON.stringify({
                error: 'Falta configurar la variable secreta GEMINI_API_KEY en Cloudflare Pages.'
            }),
            {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            }
        );
    }

    // 2. Modelo de Gemini a utilizar
    const model = env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    try {
        // 3. Leer la consulta JSON enviada desde index.html
        const body = await request.json();

        // 4. Enviar a Google Gemini usando el encabezado oficial x-goog-api-key
        const googleResponse = await fetch(geminiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey
            },
            body: JSON.stringify(body)
        });

        // 5. Regresar la respuesta de Gemini a tu página web
        const responseData = await googleResponse.text();

        return new Response(responseData, {
            status: googleResponse.status,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(
            JSON.stringify({
                error: 'Error al conectar con la API de Gemini desde Cloudflare Pages.'
            }),
            {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            }
        );
    }
}