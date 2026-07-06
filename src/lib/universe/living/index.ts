import { ExistenceObserver } from "../civilization";

export { clearCivilizationState as clearLivingState } from "../civilization";
export { CivilizationEngine } from "../civilization";

export class LivingUniverse {
  private observer: ExistenceObserver;

  constructor(world: import("@/types/world").WorldPreview) {
    this.observer = new ExistenceObserver(world);
  }

  get engine() {
    return this.observer.engine;
  }

  arrive() {
    this.observer.arrive();
  }

  observe() {
    return this.observer.engine.observe();
  }

  focus(entityId: string) {
    this.observer.engine.focus(entityId);
  }

  resolveToken(token: string) {
    return this.observer.engine.resolveToken(token);
  }

  issueToken(entityId: string) {
    return this.observer.engine.issueToken(entityId);
  }

  tick() {
    return this.observer.engine.tick();
  }

  catchUp() {
    this.observer.engine.catchUp();
  }

  persist() {
    this.observer.engine.persist();
  }

  get graph() {
    return this.observer.engine.graph;
  }

  get state() {
    return this.observer.engine.runtime;
  }
}

export { ExistenceObserver } from "../civilization";
