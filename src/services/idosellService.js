const axios = require('axios');
require('dotenv').config({ path: './.env' });

const IDOSELL_API_URL = process.env.IDOSell_API_URL;
const IDOSELL_API_KEY = process.env.IDOSell_API_KEY;

const ITEMS_PER_PAGE = 100;
const MAX_TOTAL_ORDERS_TO_FETCH = 1000; // Pobranie 1000 zamowien narazie

const headers = {
    'Accept': 'application/json',
    'X-API-KEY': IDOSELL_API_KEY,
};

async function fetchAllOrders() {
    let allOrders = [];
    let offset = 0;
    let hasMore = true;

    try {
        console.log('Rozpoczynam pobieranie zamówień z idoSell');

        while (hasMore && allOrders.length < MAX_TOTAL_ORDERS_TO_FETCH) {
            const params = {
                offset: offset,
                limit: Math.min(ITEMS_PER_PAGE, MAX_TOTAL_ORDERS_TO_FETCH - allOrders.length),
                dateFrom: '2015-01-01T00:00:00Z',
                dateTo: new Date().toISOString(),
            };

            const currentApiUrl = `${IDOSELL_API_URL}orders/orders`;

            console.log(`Pobieranie: ${currentApiUrl} z offsetem ${params.offset} i limitem ${params.limit}`);

            const response = await axios.get(currentApiUrl, {
                headers: headers,
                params: params,
            });

            const currentBatch = response.data?.Results || [];

            if (currentBatch.length === 0) {
                console.log(`Brak kolejnych zamówień do pobrania z offsetem ${offset}.`);
                hasMore = false;
            } else {
                allOrders = allOrders.concat(currentBatch);
                offset += ITEMS_PER_PAGE;
            }

            if (allOrders.length >= MAX_TOTAL_ORDERS_TO_FETCH) {
                console.log('Pobrano wszystkie');
                break;
            }
        }

        console.log(`Pobrano łącznie ${allOrders.length}`);
        return allOrders;
    } catch (error) {
        console.error('BŁĄD PODCZAS POBIERANIA ZAMÓWIEŃ Z IDOSELL:');
        if (error.response) {
            console.error('Status HTTP:', error.response.status);
            console.error('Dane odpowiedzi (błędu):', JSON.stringify(error.response.data, null, 2));
            console.error('Nagłówki odpowiedzi:', error.response.headers);
            console.error('URL żądania:', error.config.url);
            console.error('Parametry żądania:', error.config.params);
        } else if (error.request) {
            console.error('Brak odpowiedzi od serwera. Żądanie:', error.request);
        } else {
            console.error('Błąd konfiguracji żądania:', error.message);
        }
        console.error('Cały obiekt błędu:', error);
        return [];
    }
}


module.exports = {
    fetchAllOrders,
};