const cron = require('node-cron');
const fs = require('fs/promises');
const path = require('path');
const { fetchAllOrders } = require('../services/idosellService');
const { processOrders } = require('../utils/dataProcessor');

const DATA_FILE_PATH = path.join(__dirname, '../../data/orders.json');

async function fetchDataAndSave() {
    try {
        console.log('Rozpoczynam pobieranie i przetwarzanie danych zamówień...');
        const rawOrders = await fetchAllOrders();
        const processedOrders = processOrders(rawOrders);

        await fs.writeFile(DATA_FILE_PATH, JSON.stringify(processedOrders, null, 2), 'utf8');
        console.log('Dane zamówień zostały pomyślnie zaktualizowane i zapisane.');
    } catch (error) {
        console.error('Błąd podczas pobierania lub zapisywania danych zamówień:', error);
    }
}

function startCronJob() {
    cron.schedule('0 0 * * *', () => {
        console.log('Uruchamiam zadanie cron: codzienne pobieranie zamówień...');
        fetchDataAndSave();
    });

    fetchDataAndSave();
}

module.exports = {
    startCronJob,
    fetchDataAndSave
};