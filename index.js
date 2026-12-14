// Load optional .env file (used on the server for credentials).
try {
    process.loadEnvFile();
} catch (error) {
    if (error.code !== "ENOENT") {
        throw error;
    }
}

// FRAMEWORKS AND VARIABLES
const express = require("express");
const app = express();
const { engine } = require("express-handlebars");
const projects = require("./data.json");

app.engine("handlebars", engine());
app.set("view engine", "handlebars");

// SERVE CONTENTS
app.use(express.static("./projects"));
app.use(express.static("./public"));

// WELCOME PAGE
app.get("/", (req, res) => {
    res.render("welcome", {
        layout: "main",
        projects,
        // helpers: {
        //     toUpperCase(projects) {
        //         return projects.toUpperCase();
        //     },
        // },
    });
});

// DESCRIPTION PAGES
app.get("/:project/description", (req, res) => {
    const project = req.params.project;
    // const { project } = req.params // is the same as line above
    // console.log(":project:", req.params.project);
    // console.log("project variable:", project)
    const selectedProject = projects.find((item) => item.directory == project); // `projects` refers to the the `const` on top (json-file), `find()` is a method on arrays, `item` is the value of the array at each point in the array during the iteration

    res.render("description", {
        layout: "main",
        projects,
        selectedProject,
        // helpers: {
        //     toUpperCase(projects) {
        //         return projects.toUpperCase();
        //     },
        // },
        // helpers: {
        //     bgc(selectedProject) {
        //         return (selectedProject.style.color = "white");
        //     },
        // },
    });

    if (!selectedProject) {
        return res.sendStatus(404);
    }
});

// run only when index.js is run by node, not by the test runner:
if (require.main === module) {
    app.listen(process.env.PORT || 8080, () =>
        console.log("Server Listening!")
    );
}

module.exports = app;
