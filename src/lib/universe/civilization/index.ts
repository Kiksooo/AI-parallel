import { CivilizationEngine } from "./engine";

export { CivilizationEngine, clearCivilizationState } from "./engine";
export type { CivilizationMemory } from "./memory";

export class ExistenceObserver {
  readonly engine: CivilizationEngine;

  constructor(world: import("@/types/world").WorldPreview) {
    this.engine = new CivilizationEngine(world);
  }

  arrive() {
    this.engine.arrive();
    return this.engine.observe();
  }

  stumble(token: string) {
    const id = this.engine.resolveToken(token);
    if (id) this.engine.focus(id);
    return this.engine.observe();
  }

  pulse(): string[] {
    return this.engine.tick().map((s) => s.line);
  }
}
