// Node 24 strips TypeScript natively; resolve the extensionless imports used by Vite.
import {registerHooks, stripTypeScriptTypes} from 'node:module';
registerHooks({
  resolve(specifier, context, nextResolve) {
    try { return nextResolve(specifier, context); }
    catch (error) {
      if (error.code === 'ERR_MODULE_NOT_FOUND' && /^\.{1,2}\//.test(specifier) && !/\.[a-z]+$/i.test(specifier)) return nextResolve(specifier + '.ts', context);
      throw error;
    }
  },
  load(url, context, nextLoad) {
    const result = nextLoad(url, context);
    if (!url.endsWith('.ts')) return result;
    return {format: 'module', source: stripTypeScriptTypes(Buffer.from(result.source).toString('utf8'), {mode: 'transform', sourceUrl: url})};
  },
});
