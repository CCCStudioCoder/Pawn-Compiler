import CompileBuffer from "./buffer";

interface CompileError {
	message: string;
	trace: CompileBuffer;
}

export default class Compiler {

	static instance: Compiler = null;

	public errors: CompileError[] = [];

	constructor() {
		Compiler.instance = this;
	}

	static error(message: string, trace: CompileBuffer) {
		Compiler.instance.errors.push({ message, trace });
	}

}