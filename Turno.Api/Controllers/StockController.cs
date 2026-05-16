using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Turno.Domain.Entities; 
using Turno.Infrastructure.Persistence; 

namespace Turno.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class StockController : ControllerBase
    {
        private readonly TurnoDbContext _context; 

        public StockController(TurnoDbContext context)
        {
            _context = context;
        }

        // 1. CONSULTA GLOBAL: GET /api/stock/disponibles
        // Devuelve la carta de la picantería filtrada solo por stock real
        [HttpGet("disponibles")]
        public async Task<IActionResult> GetProductosDisponibles()
        {
            var productos = await _context.Set<Producto>()
                .Where(p => p.Stock > 0) 
                .ToListAsync();

            return Ok(productos);
        }

        // 2. ALERTAS: GET /api/stock/alertas
        [HttpGet("alertas")]
        public async Task<IActionResult> GetAlertasStock()
        {
            var alertasInsumos = await _context.Set<Producto>()
                .Where(p => p.Stock < 5 && p.Stock > 0) // Alertas de platos por agotarse
                .Select(p => new { p.Id, p.Nombre, p.Stock })
                .ToListAsync();

            return Ok(alertasInsumos);
        }

        // 3. ACTUALIZACIÓN: PUT /api/stock/actualizar
        [HttpPut("actualizar")]
        public async Task<IActionResult> ActualizarStockPlato([FromBody] ActualizarStockDto dto)
        {
            var producto = await _context.Set<Producto>().FindAsync(dto.ProductoId);
            if (producto == null) return NotFound(new { mensaje = "El plato especificado no existe." });

            producto.Stock = dto.NuevoStock;
            await _context.SaveChangesAsync();

            return Ok(new { mensaje = $"Stock de {producto.Nombre} fijado en {dto.NuevoStock} porciones." });
        }
    }

    public class ActualizarStockDto
    {
        public int ProductoId { get; set; }
        public int NuevoStock { get; set; }
    }
}
