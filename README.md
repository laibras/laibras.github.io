# Portfólio visual — guia rápido

Site em HTML + CSS puro. Não precisa instalar nada, não tem build, e roda de graça no GitHub Pages.

## Estrutura

```
index.html                  ← home (lista de projetos, sobre, contato)
assets/css/style.css        ← todo o visual; cores e fontes no topo do arquivo
assets/img/                 ← imagens da home
projetos/
  _modelo/                  ← modelo: NÃO edite, só copie
  textura-fotogrametria/    ← um projeto (o nome da pasta vira o endereço da página)
    index.html
    img/                    ← figuras, mapas e gráficos deste projeto
```

Fora do site (no `.gitignore`, não vão para o GitHub):

```
_materiais/                 ← materiais brutos (fotos, ensaios, modelos 3D, PDFs)
  <nome-do-projeto>/        ← mesmo nome da pasta em projetos/
  geral/                    ← coisas da home e sobras sem projeto
_scripts/                   ← scripts Python que geram figuras e dados das páginas
```

Regra: o material bruto de `projetos/X` fica em `_materiais/X`.
Não renomeie pastas de `projetos/` depois que a página estiver no ar: o endereço muda e os links antigos quebram.

## Adicionar um projeto novo (5 minutos)

1. Copie a pasta `projetos/_modelo` e renomeie, ex.: `projetos/acessibilidade-onibus-fortaleza`
   (minúsculas, sem acento, hífens no lugar de espaços).
2. Coloque as figuras em `img/` dessa pasta (PNG, JPG, SVG ou WebP; ideal até ~500 KB cada).
3. Abra o `index.html` da pasta e troque tudo que está entre `[colchetes]`.
   Apague os blocos que não usar (números, figura larga, figuras lado a lado, citação).
4. Na home (`index.html` da raiz), copie o bloco marcado `CARTÃO DE PROJETO`
   e ajuste o link, a imagem, o título e as etiquetas.
5. Salve, envie para o GitHub (commit + push) e em ~1 minuto está no ar.

Dica: abra os arquivos direto no navegador (duplo clique no `index.html`) para ver antes de publicar.

## Publicar no GitHub Pages (uma vez só)

1. Crie um repositório no GitHub. Se o nome for `SEU-USUARIO.github.io`, o site fica em
   `https://SEU-USUARIO.github.io`; com outro nome (ex.: `portfolio`), fica em
   `https://SEU-USUARIO.github.io/portfolio`.
2. Envie todos estes arquivos para a branch `main` (pelo site do GitHub dá para arrastar a pasta em "Add file → Upload files").
3. Em **Settings → Pages**, em "Build and deployment", escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`, e salve.

O arquivo `.nojekyll` evita que o GitHub processe o site; deixe-o lá.

## Blocos disponíveis na página de projeto

| Bloco | Para quê |
|---|---|
| `<figure>` | figura com legenda, na largura do texto |
| `<figure class="largo">` | figura mais larga que o texto (bom para mapas) |
| `<div class="dupla">` | duas figuras lado a lado (antes/depois, cenários) |
| `<div class="numeros">` | 2 a 4 números grandes em destaque |
| `<blockquote>` | frase de impacto |
| `<dl class="ficha">` | ficha técnica no topo (período, local, métodos, publicação) |

Mapas interativos (Leaflet, Kepler, QGIS2Web) e gráficos interativos podem entrar depois
como uma página extra dentro da pasta do projeto, linkada a partir do texto.

## Paleta de cores

Paleta "Concreto" (clara). As cores ficam no bloco de paleta no topo do `style.css`.

## Foto do Sobre

Salve sua foto em `assets/img/` (quadrada, ~400x400 px) e troque `foto.svg` pelo nome dela no `index.html`.
