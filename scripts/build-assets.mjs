import { build, context } from 'esbuild';
import { compileAsync } from 'sass';
import { mkdir, writeFile } from 'node:fs/promises';
import { watch } from 'node:fs';

const production = process.argv.includes('--production');
const watchMode = process.argv.includes('--watch');
await mkdir('public/js', { recursive: true });
await mkdir('public/css', { recursive: true });

const options = {
    entryPoints: ['resources/js/app.js'],
    bundle: true,
    outfile: 'public/js/app.js',
    minify: production,
    sourcemap: !production,
};
async function css() {
    const result = await compileAsync('resources/sass/app.scss', {
        style: production ? 'compressed' : 'expanded',
        sourceMap: false,
    });
    await writeFile('public/css/app.css', result.css);
}
await css();
if (watchMode) {
    const ctx = await context(options);
    await ctx.watch();
    let timer;
    watch('resources/sass', { recursive: true }, () => {
        clearTimeout(timer);
        timer = setTimeout(() => css().catch(console.error), 100);
    });
} else {
    await build(options);
}
