export interface Article {
  id: string; // A chave primária do artigo no banco de dados
  titulo: string;
  resumo: string;
  palavrasChave: string[];
  dataPublicacao: string;
  revistaId: number; 
}