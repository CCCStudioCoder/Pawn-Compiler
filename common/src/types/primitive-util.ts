import CompileBuffer from "../buffer";

export function isInList(object: any, _buffer: CompileBuffer, typeDef: string[]) {
	return typeof object === "string" && typeDef.includes(object);
}