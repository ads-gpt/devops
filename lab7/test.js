
const assert = require("node:assert/strict");
const { test } = require("node:test");
const app = require("./server");

test("Application health check", async () => {
    const server = app.listen(0);

    try {
        const port = server.address().port;
        const response = await fetch(
            `http://localhost:${port}/health`
        );

        const data = await response.json();

        assert.equal(response.status, 200);
        assert.equal(data.status, "success");

        console.log("Health check passed");
    } finally {
        server.close();
    }
});
