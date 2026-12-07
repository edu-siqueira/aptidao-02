import { Observable, defer, of } from 'rxjs';

export abstract class ArmazenamentoLocalService<T extends { id: number }> {

  protected constructor(private readonly chave: string) { }

  public listar(): Observable<T[]> {
    return defer(() => of(this.lerLista()));
  }

  public cadastrar(item: Omit<T, 'id'>): Observable<T> {
    return defer(() => {
      const lista = this.lerLista();
      const novoItem = { ...item, id: this.gerarId(lista) } as T;
      this.gravarLista([...lista, novoItem]);
      return of(novoItem);
    });
  }

  public editar(item: T): Observable<T> {
    return defer(() => {
      const lista = this.lerLista().map((itemSalvo) => itemSalvo.id === item.id ? item : itemSalvo);
      this.gravarLista(lista);
      return of(item);
    });
  }

  public excluir(id: number): Observable<void> {
    return defer(() => {
      const lista = this.lerLista().filter((itemSalvo) => itemSalvo.id !== id);
      this.gravarLista(lista);
      return of(undefined);
    });
  }

  private lerLista(): T[] {
    const json = localStorage.getItem(this.chave);
    return json ? JSON.parse(json) as T[] : [];
  }

  private gravarLista(lista: T[]): void {
    localStorage.setItem(this.chave, JSON.stringify(lista));
  }

  private gerarId(lista: T[]): number {
    return Math.max(0, ...lista.map((item) => item.id)) + 1;
  }
}
