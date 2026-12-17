import { lstatSync, mkdirSync, readFileSync, realpathSync, renameSync,
  unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

type Parser<T> = (data: unknown) => T;

function directory(path: string) {
  try { mkdirSync(path, { mode: 0o700 }); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  }
  if (!lstatSync(path).isDirectory()) throw Error("Expected a real directory");
}

function present(path: string) {
  const stat = lstatSync(path, { throwIfNoEntry: false });
  if (!stat) return false;
  if (!stat.isFile() || stat.nlink !== 1) throw Error("Unsafe file");
  return true;
}

function load<T>(path: string, parse: Parser<T>): T | undefined {
  if (!present(path)) return undefined;
  const bytes = readFileSync(path);
  return parse(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)));
}

function replace(path: string, body: string) {
  const tmp = path + "." + randomUUID() + ".tmp";
  try {
    writeFileSync(tmp, body, { flag: "wx", mode: 0o600, flush: true });
    renameSync(tmp, path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST" && present(tmp)) unlinkSync(tmp);
    throw error;
  }
}

// All cooperating writers hold the lock from the initial read through rename.
export class FileManager {
  private root: string;
  constructor(project = process.cwd()) { this.root = realpathSync(project); }

  private file(name: string) {
    if (!/^[a-z][a-z0-9_-]{0,63}\.json$/.test(name) ||
        /^(con|prn|aux|nul|com[0-9]|lpt[0-9])\./.test(name)) throw Error("Invalid name");
    const home = join(this.root, ".cerberus");
    const dir = join(home, "memory");
    directory(home);
    directory(dir);
    return join(dir, name);
  }

  private locked<T>(name: string, action: (path: string) => T): T {
    const path = this.file(name);
    const lock = path + ".lock";
    writeFileSync(lock, String(process.pid), { flag: "wx", mode: 0o600 });
    try { return action(path); }
    finally { unlinkSync(lock); }
  }

  read<T>(name: string, parse: Parser<T>): T | undefined {
    const path = this.file(name);
    const data = load(path, parse);
    if (data === undefined && present(path + ".bak")) throw Error("Missing primary. Review backup first.");
    return data;
  }

  update<T>(name: string, parse: Parser<T>, change: (old: T | undefined) => T): T {
    return this.locked(name, path => {
      const old = load(path, parse);
      const backup = path + ".bak";
      if (old === undefined && present(backup)) throw Error("Missing primary. Review backup first.");
      const previous = old === undefined ? undefined : JSON.stringify(old, null, 2);
      const body = JSON.stringify(parse(change(old)), null, 2);
      const result = parse(JSON.parse(body));
      if (previous !== undefined) {
        present(backup);
        replace(backup, previous + "\n");
      }
      replace(path, body + "\n");
      return result;
    });
  }

  restore<T>(name: string, parse: Parser<T>): T {
    return this.locked(name, path => {
      present(path);
      const saved = load(path + ".bak", parse);
      if (saved === undefined) throw Error("No backup");
      const body = JSON.stringify(saved, null, 2);
      const result = parse(JSON.parse(body));
      replace(path, body + "\n");
      return result;
    });
  }
}

