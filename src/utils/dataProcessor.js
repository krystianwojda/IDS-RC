
function processOrders(orders) {
    return orders.map(order => {
        let totalWorthCalculated = 0;

        const products = order.orderDetails?.productsResults?.map(product => {
            const productPrice = parseFloat(product.productOrderPrice) || 0;
            const productQuantity = parseInt(product.productQuantity) || 0;

            totalWorthCalculated += (productPrice * productQuantity);

            return {
                productID: product.productId,
                quantity: productQuantity,
            };
        }) || [];

        const orderWorthFromAPI = parseFloat(order.orderDetails?.payments?.orderCurrency?.orderProductsCost) || 0;
        const finalOrderWorth = orderWorthFromAPI > 0 ? orderWorthFromAPI : parseFloat(totalWorthCalculated.toFixed(2));

        return {
            orderID: order.orderId,
            products: products,
            orderWorth: finalOrderWorth,
        };
    });
}

module.exports = {
    processOrders,
};