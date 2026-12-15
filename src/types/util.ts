import {isUndefined} from "./primitive";
import CompileBuffer from "../buffer";
import Compiler from "../compiler";

export type BufferConsumer<T> = (buffer: CompileBuffer) => T;
export type ContextConsumer<T> = (object: any, buffer: CompileBuffer) => T;

export type TypeChecker = ContextConsumer<boolean>;
export type Pattern = {
    [Key in keyof any]: TypeChecker
};
export type PatternChecker<T> = (object: any, buffer: CompileBuffer, typeDef: T) => boolean;

export function use<T>(checker: PatternChecker<T>, pattern: BufferConsumer<T>|T): TypeChecker {
    return (object: any, buffer) => {
        const typeDef = typeof pattern === "function" ? (pattern as BufferConsumer<T>)(buffer) : pattern;
        return checker(object, buffer, typeDef);
    };
}

type Action = ContextConsumer<void>;
export function withAction(checker: TypeChecker, action: Action): TypeChecker {
    return (object: any, buffer: CompileBuffer) => {
        action(object, buffer);
        return checker(object, buffer);
    };
}

export function asChild<N extends string>(name: N, check: TypeChecker, ...variables: string[]): Record<N, TypeChecker> {
    return {
        [name]: (object: any, buffer: CompileBuffer) => buffer.createChildWithCheck(object, name, check, variables) === null
    } as Record<N, TypeChecker>;
}

export function matchPattern(object: any, buffer: CompileBuffer, typeDef: Pattern) {
    for(const prop in typeDef) {
        if(typeDef[prop] !== isUndefined && object[prop] === undefined) return false;
        if(buffer.createChildWithCheck(object[prop], prop, typeDef[prop]) === null) return false;
    }
    return true;
}

export function pattern(pattern: Pattern): TypeChecker {
    return use(matchPattern, pattern);
}

export function record(object: any, buffer: CompileBuffer, typeDef: { checker: TypeChecker, props: string[] }) {
    let valids = 0;
    for(const prop of typeDef.props) {
        if(object[prop] !== undefined) {
            if(!typeDef.checker(object[prop], buffer)) {
                return false;
            }
            valids++;
        }
    }
    if(valids == 0) {
        Compiler.error("Empty records are not allowed", buffer);
        return false; // Could be true to avoid dubble error
    }
}

export function isArray(object: any, buffer: CompileBuffer, typeDef: TypeChecker) {
    if(!Array.isArray(object)) return false;
    for(const [i, el] of object.entries()) {
        if(buffer.createChildWithCheck(el, i, typeDef)) return false;
    }
    return true;
}

export function isEither(object: any, buffer: CompileBuffer, ...typeDef: TypeChecker[]) {
    for(const type of typeDef) {
        if(type(object, buffer)) return true;
    }
    return false;
}

export function optional(key: string, buffer: CompileBuffer, typeDef: TypeChecker, defaultValue: () => unknown = () => undefined) {
    return (object: any) => {
        if(object === undefined) {
            buffer.editProp(key, defaultValue());
        } else {
            if(!typeDef(object, buffer)) return false;
        }
        return true;
    }
}
