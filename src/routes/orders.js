const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const { stringify } = require('csv-stringify');
const { basicAuth } = require('../utils/auth');

const router = express.Router();
const DATA_FILE_PATH = path.join(__dirname, '../../data/orders.json');

async function getOrdersData(req, res, next) {
    try {
        const data = await fs.readFile(DATA_FILE_PATH, 'utf8');
        req.orders = JSON.parse(data);
        next();
    } catch (error) {
        console.error('Błąd podczas wczytywania danych zamówień:', error);
        res.status(500).send('Błąd serwera podczas wczytywania danych.');
    }
}

// Endpoint do CSV
router.get('/orders/csv', basicAuth, getOrdersData, (req, res) => {
    const { minWorth, maxWorth } = req.query;
    let filteredOrders = req.orders;

    // Filtrowanie po wartości zamówienia
    if (minWorth) {
        filteredOrders = filteredOrders.filter(order => order.orderWorth >= parseFloat(minWorth));
    }
    if (maxWorth) {
        filteredOrders = filteredOrders.filter(order => order.orderWorth <= parseFloat(maxWorth));
    }

    // Przygotowanie danych do CSV
    const columns = [
        { key: 'orderID', header: 'Order ID' },
        { key: 'orderWorth', header: 'Order Worth' },
        // Możesz dodać więcej kolumn, np. spłaszczając produkty, jeśli są potrzebne w CSV
    ];

    // Jeśli chcesz produkty w CSV, musisz je spłaszczyć lub przedstawić jako string
    const csvData = filteredOrders.map(order => ({
        orderID: order.orderID,
        orderWorth: order.orderWorth,
        products: order.products.map(p => `${p.productID}:${p.quantity}`).join('; '),
    }));

    stringify(csvData, { header: true, columns: columns }, (err, output) => {
        if (err) {
            console.error('Błąd podczas generowania CSV:', err);
            return res.status(500).send('Błąd generowania CSV.');
        }
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="orders.csv"');
        res.send(output);
    });
});

// Endpoint do pobierania konkretnego zamówienia
router.get('/orders/:orderId', basicAuth, getOrdersData, (req, res) => {
    const { orderId } = req.params;
    const order = req.orders.find(o => o.orderID === orderId);

    if (order) {
        res.json(order);
    } else {
        res.status(404).send('Zamówienie nie znaleziono.');
    }
});

module.exports = router;