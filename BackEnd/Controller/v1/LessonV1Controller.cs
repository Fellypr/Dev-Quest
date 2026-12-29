#nullable enable
using Asp.Versioning;
using BackEnd.DTOs.v1;
using BackEnd.Extensions;
using BackEnd.interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackEnd.controller;

[ApiController]
[ApiVersion("1.0")]
[Authorize]
[Route("api/v{version:apiVersion}/lessons")]
public class LessonV1Controller : ControllerBase
{
    private readonly ILessonContentService _lessonContentService;

    public LessonV1Controller(ILessonContentService lessonContentService)
    {
        _lessonContentService = lessonContentService;
    }

    [HttpGet("{lessonId:int}/content")]
    public Task<IActionResult> GetLessonContent(
        [FromRoute] int lessonId,
        CancellationToken cancellationToken)
    {
        return HandleLessonContentRequestAsync(lessonId, forceRegenerate: false, cancellationToken);
    }

    [HttpPost("{lessonId:int}/content/regenerate")]
    public Task<IActionResult> RegenerateLessonContent(
        [FromRoute] int lessonId,
        CancellationToken cancellationToken)
    {
        return HandleLessonContentRequestAsync(lessonId, forceRegenerate: true, cancellationToken);
    }

    private async Task<IActionResult> HandleLessonContentRequestAsync(
        int lessonId,
        bool forceRegenerate,
        CancellationToken cancellationToken)
    {
        if (!User.TryGetAuthenticatedUserId(out var userId))
        {
            return Unauthorized(ApiResponse<LessonContentResponseV1Dto>.Erro("Usuário não autenticado."));
        }

        if (lessonId <= 0)
        {
            return BadRequest(ApiResponse<LessonContentResponseV1Dto>.Erro("Identificador da aula inválido."));
        }

        var response = await _lessonContentService.GetOrGenerateLessonContentAsync(
            lessonId,
            userId,
            forceRegenerate,
            cancellationToken);

        if (!response.Sucesso)
        {
            if (response.Mensagem.Contains("Acesso negado", StringComparison.OrdinalIgnoreCase))
            {
                return StatusCode(StatusCodes.Status403Forbidden, response);
            }

            if (response.Mensagem.Contains("não encontrada", StringComparison.OrdinalIgnoreCase))
            {
                return NotFound(response);
            }

            if (response.Mensagem.Contains("temporariamente", StringComparison.OrdinalIgnoreCase) ||
                response.Mensagem.Contains("Tempo limite", StringComparison.OrdinalIgnoreCase) ||
                response.Mensagem.Contains("Não foi possível conectar", StringComparison.OrdinalIgnoreCase))
            {
                return StatusCode(StatusCodes.Status503ServiceUnavailable, response);
            }

            return BadRequest(response);
        }

        return Ok(response);
    }
}
