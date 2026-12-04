import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath } from 'node:url';
export default defineConfig({
  root:fileURLToPath(new URL('.',import.meta.url)),base:'./',publicDir:false,
  plugins:[viteSingleFile()],
  build:{outDir:'../dist-island',emptyOutDir:true,target:'es2022',modulePreload:false,sourcemap:false,
    assetsInlineLimit:()=>true,cssCodeSplit:false,rollupOptions:{output:{inlineDynamicImports:true}}}
});