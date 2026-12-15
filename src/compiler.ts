import CompileBuffer from "./buffer";

interface CompileError {
	message: string;
	trace: CompileBuffer;
}

export default class Compiler {

	static instance: Compiler|null = null;

	public errors: CompileError[] = [];

	constructor() {
		Compiler.instance = this;
	}

	static error(message: string, trace: CompileBuffer) {
		Compiler.instance!.errors.push({ message, trace });
	}

	printErrors(printStack: boolean) {
		if(this.errors.length == 0) {
			console.log("Builded without any error!");
		} else {
			for(const { message, trace } of this.errors) {
				console.error(message);
				if(printStack) {
					let buffer = trace;
					while(buffer.parent !== null) {
						console.log("\n at " + buffer.name);
						buffer = buffer.parent;
					}
				}
			}
		}
	}

}