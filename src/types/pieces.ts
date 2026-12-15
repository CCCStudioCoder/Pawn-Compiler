import {use, matchPattern, isEither, optional} from "./util";
import {isString} from "./primitive";
import {isNumber} from "./primitive";
import {isInList} from "./primitive-util";

export const dirs = ["all", "x", "y", "left", "right", "up", "down"];

export const isMovement = use(matchPattern, (buffer) => {return{
    type: use(isEither, use(isInList, ["orthogonal", "diagonal"])),
    dirs: use(isInList, dirs),
    length: isNumber,
    boostedLength: optional("boostedLength", buffer, isNumber, () =>
        buffer.assertExist("length", isNumber, 1))
}})

export const isPiece = use(matchPattern, (buffer) => {return{
    name: isString,
    image: optional("image", buffer, isString, () => {
        return buffer.namespaced(buffer.assertExist("name", isString, "").toLowerCase());
    }),
    movement: use(matchPattern, {

    })
}});