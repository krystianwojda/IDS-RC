const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const basicAuth = require('express-basic-auth');
const { startCronJob } = require('./src/cron/fetchOrdersCron');

require('dotenv').config({ path: './.env' });

const app = express();
const PORT = 3000;


const DATA_FILE_PATH = path.join(__dirname, 'data', 'orders.json');

//Config protecta
const authenticatedUsers = {
    [process.env.API_USERNAME]: process.env.API_PASSWORD
};

const basicAuthMiddleware = basicAuth({
    users: authenticatedUsers,
    challenge: true,
    unauthorizedResponse: 'Unauthorized'
});

// Generowanie CSV
async function generateOrdersCsv(minWorth = 0, maxWorth = Infinity) {
    let orders = [];
    try {
        const data = await fs.readFile(DATA_FILE_PATH, 'utf8');
        orders = JSON.parse(data);
    } catch (error) {
        console.error('Błąd odczytu lub parsowania pliku orders.json:', error);
        return "";
    }

    const filteredOrders = orders.filter(order => {
        const meetsMin = order.orderWorth >= minWorth;
        const meetsMax = order.orderWorth <= maxWorth;
        return meetsMin && meetsMax;
    });

    let csvContent = "OrderID,OrderWorth,Products (ID: Quantity)\n";
    filteredOrders.forEach(order => {
        const productsDetails = order.products.map(product => {
            return `${product.productID}: ${product.quantity}`;
        }).join('; ');
        csvContent += `${order.orderID},${order.orderWorth},"${productsDetails}"\n`;
    });

    return csvContent;
}

// Protect dla calego api
app.use('/api', basicAuthMiddleware);

// Endpoint API do CSV
app.get('/api/orders/csv', async (req, res) => {
    try {
        const minWorth = parseFloat(req.query.minWorth) || 0;
        const maxWorth = parseFloat(req.query.maxWorth) || Infinity;
        const csv = await generateOrdersCsv(minWorth, maxWorth);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="orders_${Date.now()}.csv"`);
        res.status(200).send(csv);
    } catch (error) {
        console.error('Błąd podczas generowania pliku CSV:', error);
        res.status(500).send('Wystąpił błąd podczas generowania pliku CSV.');
    }
});

// Endpoint API do detalu zamowienia
app.get('/api/orders/:orderId', async (req, res) => {
    try {
        const orderIdToFind = req.params.orderId;
        const data = await fs.readFile(DATA_FILE_PATH, 'utf8');
        const orders = JSON.parse(data);
        const foundOrder = orders.find(order => order.orderID === orderIdToFind);
        if (foundOrder) {
            res.status(200).json(foundOrder);
        } else {
            res.status(404).json({ error: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});


// ----------------------------------------------------
// START SERWERA I ZADANIA CRON
// ----------------------------------------------------

app.listen(PORT, () => {
    console.log(`Serwer API uruchomiony na porcie ${PORT}`);
    startCronJob();
});