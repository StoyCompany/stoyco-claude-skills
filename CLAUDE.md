# Stoyco: consultas de AWS, PRs y proyectos

Este proyecto sirve para consultar información, no para modificarla.

## Reglas

- Por defecto, solo lectura: list, describe, get y consultas de costos.
- Nunca crees, modifiques, borres ni apruebes recursos en AWS, PRs o repositorios sin confirmación explícita.
- Para AWS, usa `--query` y `--max-items` para traer solo lo necesario y ahorrar tokens.
- Para PRs de GitHub, usa `gh pr list` y `gh pr view`. Para CodeCommit, usa `aws codecommit` y `git` sobre el repositorio clonado.
- Para proyectos locales, delega la exploración en el subagente `explorador`.
- Si hay un índice local de proyectos (`PROYECTOS.md`, cargado desde `CLAUDE.local.md`), consúltalo primero en vez de escanear directorios.
- Respuestas concisas: tabla o lista corta con lo importante, y después el detalle solo si lo pido.
- No muestres secretos, claves ni contenido de `~/.aws`.
