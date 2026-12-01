# Configurar AWS SSO en Claude Code

Este documento explica cómo configurar AWS SSO en Claude Code para que funcione tanto en **VS Code** como en **Terminal (CLI)**.

## ¿Por qué es importante?

Cuando usas Claude Code con AWS SSO, obtienes:
- ✅ Autenticación automática con tu perfil de AWS
- ✅ Acceso a recursos de AWS sin pasar credenciales manuales
- ✅ Sesión de SSO se refresca automáticamente
- ✅ Funciona igual en VSCode y Terminal

## Configuración

La configuración se define en `.claude/settings.json` del proyecto:

```json
{
  "awsAuthRefresh": "aws sso login --profile stoyco-dev",
  "env": {
    "CLAUDE_CODE_USE_ANTHROPIC_AWS": "1",
    "ANTHROPIC_AWS_WORKSPACE_ID": "wrkspc_01RLfBFzENxuYzNLgUkD2Zkm",
    "AWS_PROFILE": "stoyco-dev",
    "AWS_REGION": "us-east-1"
  },
  "hooks": {
    "SessionStart": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "aws sso login --profile stoyco-dev 2>/dev/null || true"
          }
        ]
      }
    ]
  }
}
```

### Explicación de cada línea

| Setting | Valor | Qué hace |
|---------|-------|----------|
| `awsAuthRefresh` | `aws sso login --profile stoyco-dev` | Comando para refrescar la sesión SSO |
| `CLAUDE_CODE_USE_ANTHROPIC_AWS` | `1` | Habilita AWS como proveedor de autenticación |
| `ANTHROPIC_AWS_WORKSPACE_ID` | ID del workspace | Identifica el workspace de Anthropic para AWS |
| `AWS_PROFILE` | `stoyco-dev` | Perfil de AWS a usar (debe existir en `~/.aws/config`) |
| `AWS_REGION` | `us-east-1` | Región por defecto de AWS |
| `SessionStart` hook | Comando de login | Se ejecuta automáticamente al iniciar Claude |

## Requisitos previos

1. **Tener AWS CLI instalado:**
   ```bash
   aws --version
   ```

2. **Tener configurado tu perfil de AWS SSO:**
   ```bash
   cat ~/.aws/config | grep "\[profile stoyco-dev\]"
   ```
   
   Si no existe, configúralo:
   ```bash
   aws configure sso --profile stoyco-dev
   ```

3. **VSCode extension de Claude Code instalada** (opcional, para VSCode)

## Uso en Terminal

### Primera vez

1. Abre la terminal y navega al proyecto:
   ```bash
   cd /Users/juansebastianramirezarias/Documents/dvp/stoyco/claude-aws-stoyco
   ```

2. Inicia Claude:
   ```bash
   claude
   ```

3. Claude ejecutará automáticamente `aws sso login` y te pedirá que autorices en el navegador (si es la primera vez)

### Próximas veces

```bash
cd /Users/juansebastianramirezarias/Documents/dvp/stoyco/claude-aws-stoyco
claude
```

**El login de SSO se hace automáticamente** gracias al hook de `SessionStart`.

## Uso en VS Code

1. Abre el proyecto en VS Code
2. Claude Code automáticamente cargará `.claude/settings.json` con la configuración de AWS SSO
3. Verás en la consola de Claude: `Claude Platform on AWS`

## Troubleshooting

### "No tienes sesión SSO activa"
```bash
aws sso login --profile stoyco-dev
# Luego abre Claude normalmente
```

### "ANTHROPIC_AWS_WORKSPACE_ID not found"
Verifica que el ID del workspace sea correcto en `.claude/settings.json`

### "AWS_PROFILE not configured"
Configura el perfil:
```bash
aws configure sso --profile stoyco-dev
```

### Hook de SessionStart no se ejecuta
- Verifica que estés en el directorio correcto
- Reinicia Claude Code
- Lee el archivo `.claude/settings.json` para confirmar que tiene la configuración correcta

## Referencia completa de `.claude/settings.json`

Ver el archivo `.claude/settings.json` en la raíz del proyecto para la configuración completa, incluyendo:
- Permisos de lectura/escritura
- Reglas de denegación (p.ej., no permitir delete en AWS)
- Directorios adicionales permitidos
- Plugins habilitados

## Para modificar la configuración

Si necesitas cambiar el perfil de AWS, región u otros valores:

1. Edita `.claude/settings.json`
2. Busca la sección `env` y actualiza los valores
3. Reinicia Claude Code

Ejemplo para cambiar región a `us-west-2`:
```json
"AWS_REGION": "us-west-2"
```

## Más información

- [Claude Code Docs](https://claude.com/claude-code)
- [AWS SSO Documentation](https://docs.aws.amazon.com/singlesignon/)
- [Claude Code Settings Reference](https://claude.com/docs/en/settings)
