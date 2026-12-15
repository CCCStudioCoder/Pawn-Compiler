import CompileBuffer from "../buffer";
import Compiler from "../compiler";
import {isNumber, isString} from "./primitive";
import {Pattern, isArray, isEither, pattern, TypeChecker, use, withAction} from "./util";
import {isInList} from "./primitive-util";

// TODO: smarter one-line dynamic (also for non-number type defs)
export function isValidDynamic(object: any, buffer: CompileBuffer, typeDef: {checker: TypeChecker, prop: string}) {
    if(isString(object) && typeDef.checker === isNumber && object[0] == "$") {
        const variable = object.slice(1);
        if(buffer.variables.includes(variable)) {
            buffer.editMyself({
                type: "var",
                terms: [variable]
            });
            return true
        }
        Compiler.error(`The variable "${variable}" is not valid in the current scope.`, buffer);
        return false;
    } else if(typeof object === "object" && !Array.isArray(object)) {
        return isEither(object, buffer, pattern({
            type: use(isInList, ["add", "sub", "mul", "div"]),
            terms: use(isArray, use(isValidDynamic, {
                checker: isNumber,
                prop: "terms"
            }))
        })), pattern({
            type: use(isInList, ["var"]),
            name: withAction(isString, (object, buffer) => {
                if(!buffer.variables.includes(object)) Compiler.error(`The variable "${object}" is not valid in the current scope.`, buffer)
            })
        });
    }
    return typeDef.checker(object, buffer);
}