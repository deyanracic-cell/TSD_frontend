// Typings reference file, you can add your own global typings here
// https://www.typescriptlang.org/docs/handbook/writing-declaration-files.html
type MessageType = 'warn'|'info'|'success';
type MessageHandler = (message: string|Error, type?: MessageType) => void
