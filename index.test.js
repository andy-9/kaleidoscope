const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");

const app = require("./index");
const projects = require("./data.json");

let server;
let baseUrl;

before(
    () =>
        new Promise((resolve) => {
            server = app.listen(0, "127.0.0.1", () => {
                baseUrl = `http://127.0.0.1:${server.address().port}`;
                resolve();
            });
        })
);

after(() => new Promise((resolve) => server.close(resolve)));

test("GET / lists every project", async () => {
    const res = await fetch(`${baseUrl}/`);
    const html = await res.text();

    assert.equal(res.status, 200);
    for (const project of projects) {
        assert.match(html, new RegExp(project.name));
    }
});

for (const project of projects) {
    test(`GET /${project.directory}/ serves the project`, async () => {
        const res = await fetch(`${baseUrl}/${project.directory}/`);

        assert.equal(res.status, 200);
        assert.match(res.headers.get("content-type"), /text\/html/);
    });

    test(`GET /${project.directory}/description renders its description`, async () => {
        const res = await fetch(
            `${baseUrl}/${project.directory}/description`
        );
        const html = await res.text();

        assert.equal(res.status, 200);
        assert.match(html, new RegExp(project.name));
    });
}

test("unknown routes return 404", async () => {
    const res = await fetch(`${baseUrl}/not-a-project`);

    assert.equal(res.status, 404);
});
