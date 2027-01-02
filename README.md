# Sal & Cinzas - Gerenciador de Ficha

**Versão 1.0**

Ficha de personagem para a mesa aberta Sal & Cinzas (Caves & Hexes / Old School Essentials e regras da casa).
Feita para celular e computador, em HTML, CSS e JavaScript puros, sem instalação nem cadastro.

## O que faz

- **Fichas:** vários personagens, com pastas, cemitério, exportação e importação.
- **Criação guiada:** rolagem de atributos e ouro, guardada até o personagem ser criado.
- **Ficha:** DV, CA, ataques, salvaguardas, carga, movimento e XP.
- **Inventário e mercado:** contêineres, moedas, kits, consumíveis e munição ligada à arma.
- **Grimório:** memorização, rituais e falhas arcanas.
- **Notas:** caderno em Markdown, com pastas.
- **Mapas:** pessoais e, com servidor, comunitários.
- **Dados:** fórmulas como `2d6+3` e `4d6k3`, com histórico.

## Seus dados

Fichas, notas e mapas pessoais ficam no navegador. Limpar os dados do navegador apaga tudo:
exporte cópias de vez em quando. As notas são exportadas separadamente das fichas.

## Como publicar

Site estático: na Vercel, importe este repositório sem comando de build.

## Para o Mestre

Tabelas de classes, itens e munições ficam em `dados.js`; magias, em `magias.js`.

## Créditos e licença

Anotações (`notas-motor.js`), mapas (`mapas-motor.js`, `editor.js`), rolagem de dados (`rolagens-motor.js`),
servidor (`servidor.js`) e atributos guardados até a criação (`criar.js`) foram adaptados da
Ficha Caves & Hexes, **idealizada e desenvolvida por Thomas Elmer**, sob AGPL-3.0.

Por causa disso, este site também é distribuído sob **AGPL-3.0** (arquivo `LICENSE`): o código-fonte
precisa ficar disponível para quem usa o site, e os créditos da página inicial devem permanecer.
`editor.js` reúne Excalidraw e React (MIT), com os avisos no começo do arquivo.

## Compartilhar dados e mapas (Firebase, plano gratuito Spark)

1. Em console.firebase.google.com, crie um projeto.
2. Em Realtime Database, crie o banco em modo bloqueado.
3. Na aba Regras, cole o conteúdo abaixo e publique.
4. Copie a URL do banco para `config.js`: `const FB='https://SEU-PROJETO.firebaseio.com';`
5. Publique o site de novo.

**Não há login.** Quem tiver a URL do site lê as rolagens e lê e desenha nos mapas comunitários.

```json
{
  "rules": {
    "rolagens": {
      ".read": true,
      ".indexOn": "t",
      "$k": {
        ".write": "newData.exists() ? !data.exists() : data.child('t').val() < now - 2592000000",
        ".validate": "newData.hasChildren(['q', 'e', 'v', 'r', 't'])",
        "q": {
          ".validate": "newData.isString() && newData.val().length <= 200"
        },
        "p": {
          ".validate": "newData.isString() && newData.val().length <= 200"
        },
        "e": {
          ".validate": "newData.isString() && newData.val().length <= 1000"
        },
        "v": {
          ".validate": "newData.isString() && newData.val().length <= 2000"
        },
        "r": {
          ".validate": "newData.isString() && newData.val().length <= 20000"
        },
        "d": {
          ".validate": "newData.isString() && newData.val().length <= 1000"
        },
        "m": {
          ".validate": "newData.val() === 1"
        },
        "t": {
          ".validate": "newData.val() === now"
        },
        "$outro": {
          ".validate": false
        }
      }
    },
    "mapas": {
      ".read": true,
      "$m": {
        ".write": "newData.exists() || data.child('x').val() < now - 2592000000",
        ".validate": "newData.hasChildren(['n', 't', 'm'])",
        "n": {
          ".validate": "newData.isString() && newData.val().length > 0 && newData.val().length <= 80"
        },
        "t": {
          ".validate": "newData.isNumber()"
        },
        "m": {
          ".validate": "newData.isNumber()"
        },
        "x": {
          ".validate": "newData.isNumber()"
        },
        "$outro": {
          ".validate": false
        }
      }
    },
    "mapae": {
      "$m": {
        ".read": true,
        ".write": "!newData.exists() && root.child('mapas').child($m).child('x').val() < now - 2592000000",
        "$e": {
          ".write": "newData.isString() && root.child('mapas').child($m).exists()",
          ".validate": "newData.isString() && newData.val().length < 1000000"
        }
      }
    },
    "mapaf": {
      "$m": {
        ".read": true,
        ".write": "!newData.exists() && root.child('mapas').child($m).child('x').val() < now - 2592000000",
        "$f": {
          ".write": "!data.exists() && newData.isString() && root.child('mapas').child($m).exists()",
          ".validate": "newData.isString() && newData.val().length < 4000000"
        }
      }
    }
  }
}
```
