import {TypeChecker} from "./types/index.mjs";
import Compiler from "./compiler";

type Key = string|number;
type Container<T> = Record<string, T> | T[];

export default class CompileBuffer {

    name: Key;
    parent: CompileBuffer|null = null;
    children: Container<CompileBuffer>;
    content: Container<any>;
    namespace: string;
    variables: string[];

    constructor(name: Key, parent: CompileBuffer, content: object, namespace: string, variables: string[] = []) {
        this.name = name;
        this.parent = parent;
        this.content = content;
        this.namespace = namespace;
        this.variables = variables;
        this.children = {};
    }

    private isStringRecord(value: unknown): value is Record<string, unknown> {
        return typeof value === "object"
            && value !== null
            && !Array.isArray(value);
    }

    prop<O>(key: Key, set?: O): O | undefined {
        if(Array.isArray(this.content)) {
            if(typeof key === "string") {
                Compiler.error("Trying to access a property of an array Buffer with a number: " + key, this);
                return undefined;
            }
            if(set !== undefined) (this.content as O[])[key] = set;
            return (this.content as O[])[key];
        } else {
            if(typeof key === "number" || !this.isStringRecord(this.content)) {
                Compiler.error("Trying to access a property of an object Buffer with a string: " + key, this);
                return undefined;
            }
            if(set !== undefined) this.content[key] = set;
            return this.content[key] as O;
        }
    }

    propWithCheck<O>(key: Key, set: O|undefined, check: TypeChecker, defaultValue: O): O {
        const value = this.prop<O>(key);
        if(value === undefined || !check(value, this)) {
            Compiler.error("Trying to access a property of wrong type: " + key, this);
            return defaultValue;
        }
        if(set !== undefined) this.prop(key, set);
        return set !== undefined ? set : value;
    }

    editMyself(value: object) {
        this.content = value;
    }

    editProp(prop: Key, value: any) {
        this.prop(prop, value);
    }

    assertExist<O>(prop: Key, typeDef: TypeChecker = () => true, defaultValue: O): O {
        if(!(prop in this.content)) {
            Compiler.error("Asserting existence of an undefined object: " + prop.toString(), this);
            return defaultValue;
        }
        const value = this.prop<O>(prop)
        if(value === undefined) return defaultValue;
        if(!typeDef(value, this)) {
            Compiler.error("Incorrect type of: " + prop.toString(), this);
            return defaultValue;
        }
        return value as O;
    }

    createChild(object: object, prop: Key, variables: string[] = []): CompileBuffer {
        const child = new CompileBuffer(prop, this, object, this.namespace, this.variables.concat(variables));
        if(Array.isArray(this.children)) {
            if(typeof prop !== "number") {
                Compiler.error("Trying to access a child with an incompatible key: " + prop, this);
                return child;
            }
            this.children[prop] = child;
        } else {
            if(typeof prop !== "string") {
                Compiler.error("Trying to access a child with an incompatible key: " + prop, this);
                return child;
            }
            this.children[prop] = child;
        }
        return child;
    }

    createChildWithCheck(object: object, prop: Key, check: TypeChecker, variables: string[] = []): CompileBuffer|null {
        const child = new CompileBuffer(prop, this, object, this.namespace, this.variables.concat(variables));
        if(!check(object, child)) {
            Compiler.error("Incorrect type", child);
            return null;
        }
        if(Array.isArray(this.children)) {
            if(typeof prop !== "number") {
                Compiler.error("Trying to access a child with an incompatible key: " + prop, this);
                return null;
            }
            this.children[prop] = child;
        } else {
            if(typeof prop !== "string") {
                Compiler.error("Trying to access a child with an incompatible key: " + prop, this);
                return null;
            }
            this.children[prop] = child;
        }
        return child;
    }

    namespaced(ref: string) {
        return this.namespace + ":" + ref;
    }

    build(): any {
        if(Array.isArray(this.children)) {
            for(const [i, child] of this.children.entries()) {
                this.prop(i, child.build());
            }
        } else {
            for(const prop in this.children) {
                this.prop(prop, this.children[prop].build())
            }
        }
        return this.content;
    }

}
