import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compile } from "svelte/compiler";
import translations from "../src/js/translations.js";

test("the code-sent notice exists in every language", () => {
    const languages = Object.entries(translations);
    assert.equal(languages.length, 4);
    for (const [language, texts] of languages) {
        for (const key of ["signup.codeSentEmail", "signup.codeSentSms"]) assert.ok(texts[key], `${language}: ${key}`);
        assert.notEqual(texts["signup.codeSentEmail"], texts["signup.codeSentSms"]);
    }
});

for (const form of ["Signup", "SignupGanabet365"]) {
    test(`${form} compiles with the code-sent notice`, () => {
        const source = readFileSync(new URL(`../src/lib/modals/${form}.svelte`, import.meta.url), "utf8")
            .replace(/<style[\s\S]*?<\/style>/g, "");
        assert.match(compile(source).js.code, /signup\.codeSentEmail/);
    });
}
