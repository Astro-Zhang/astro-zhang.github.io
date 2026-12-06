const sections = ['home', 'publications', 'education', 'awards', 'service', 'blog'];

async function fetchText(path) {
    const response = await fetch(path, { cache: 'no-cache' });
    if (!response.ok) {
        throw new Error(`Could not load ${path} (${response.status})`);
    }
    return response.text();
}

async function loadConfig() {
    try {
        const config = jsyaml.load(await fetchText('contents/config.yml'));
        for (const [id, value] of Object.entries(config)) {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        }
    } catch (error) {
        console.error(error);
    }
}

async function loadSection(name) {
    const section = document.getElementById(`${name}-md`);
    try {
        const markdown = await fetchText(`contents/${name}.md`);
        section.innerHTML = marked.parse(markdown);
    } catch (error) {
        section.textContent = 'This section could not be loaded.';
        console.error(error);
    }
}

const initialHash = window.location.hash;
loadConfig();
marked.use({ mangle: false, headerIds: false });
Promise.all(sections.map(loadSection)).then(async () => {
    if (MathJax.startup?.promise) {
        try {
            await MathJax.startup.promise;
            await MathJax.typesetPromise();
        } catch (error) {
            console.error(error);
        }
    }
    if (initialHash && initialHash === window.location.hash) {
        document.getElementById(initialHash.slice(1))?.scrollIntoView();
    }
});
