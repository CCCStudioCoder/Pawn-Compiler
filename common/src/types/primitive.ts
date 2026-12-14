import {isEither} from "./util";
import CompileBuffer from "../buffer";

export function isString(object) {
    return typeof object === "string";
}

export function isNumber(object) {
    return typeof object === "number";
}

export function isBoolean(object) {
    return typeof object === 'boolean';
}

export function isNull(object) {
    return object === null;
}

export function isUndefined(object) {
    return typeof object === 'undefined';
}

export function isNullOrUndefined(object, buffer: CompileBuffer) {
    return isEither(object, buffer, isNull, isUndefined);
}