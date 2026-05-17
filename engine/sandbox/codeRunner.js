const vm = require('vm');

function runStudentCode(code, ...args) {
  const sandbox = { module: {}, console };
  vm.createContext(sandbox);

  const script = new vm.Script(code);
  script.runInContext(sandbox);

  return sandbox.module.exports(...args);
}

module.exports = runStudentCode;