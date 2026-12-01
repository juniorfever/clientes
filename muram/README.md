# MURAM Arquitetura — proposta de site

Proposta de site para a **MURAM Arquitetura**, escritório de arquitetura em Lajeado, RS.

Todo o conteúdo veio do site atual do escritório: textos, nomes de projeto, categorias,
formações da equipe, logos de clientes, endereço, telefone, e-mail e registros CAU.
Nada foi inventado. A fonte é a Oxygen, a mesma do site atual, e a marca é o logo original
em SVG.

## O que tem aqui

- 35 páginas estáticas, sem dependência de servidor ou banco
- Início, quem somos, projetos, quatro páginas de categoria, clientes e contato
- Uma página para cada um dos 26 projetos, com a galeria completa e visualizador em tela cheia
- Layout responsivo, verificado em 1440, 1024, 820, 390 e 320 pixels

## O que foi corrigido em relação ao site atual

- O `<title>` da página estava vazio, então a aba do navegador e o resultado do Google mostravam
  só o endereço. Agora cada página tem título próprio.
- Não havia `description` nem tags Open Graph, então o link compartilhado chegava sem imagem e
  sem texto. Agora todas as páginas têm.
- Acrescentado dado estruturado (JSON-LD) de `ArchitecturalService` com endereço e contato.

## Como abrir

Basta abrir `index.html`. Os arquivos são estáticos.

Para gerar as páginas de novo a partir dos dados:

```
node build.js
```

Os dados ficam em `dados-projetos.json`, `dados-equipe.json` e `dados-galerias.json`.

## Créditos das imagens

As fotografias dos projetos, os retratos da equipe e os logos dos clientes pertencem à
MURAM Arquitetura e aos respectivos fotógrafos e clientes. Estão aqui apenas para esta
proposta.
