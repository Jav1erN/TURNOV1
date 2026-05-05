using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Turno.Application.DTOs;
using Turno.Domain.Entities;
using Turno.Infrastructure.Persistence;

namespace Turno.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PedidoController : ControllerBase
    {
        private readonly TurnoDbContext _context;

        public PedidoController(TurnoDbContext context)
        {
            _context = context;
        }

        // =========================
        // POST: Crear Pedido
        // =========================
        [HttpPost]
        public async Task<IActionResult> CrearPedido(CreatePedidoDto dto)
        {
            if (dto.Detalles == null || !dto.Detalles.Any())
                return BadRequest("El pedido debe tener al menos un producto");

            // Validar mesa
            var mesa = await _context.Mesas.FindAsync(dto.MesaId);
            if (mesa == null)
                return BadRequest($"Mesa {dto.MesaId} no existe");

            var pedido = new Pedido
            {
                MesaId = dto.MesaId,
                Fecha = DateTime.UtcNow,
                Estado = "Pendiente"
            };

            foreach (var item in dto.Detalles)
            {
                var producto = await _context.Productos.FindAsync(item.ProductoId);

                if (producto == null)
                    return BadRequest($"Producto {item.ProductoId} no existe");

                var detalle = new PedidoDetalle
                {
                    ProductoId = producto.Id,
                    Cantidad = item.Cantidad,
                    Precio = producto.Precio
                };

                pedido.Detalles.Add(detalle);
            }

            _context.Pedidos.Add(pedido);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                pedidoId = pedido.PedidoId,
                mesaId = pedido.MesaId,
                estado = pedido.Estado
            });
        }

        // =========================
        // GET: Listar Pedidos
        // =========================
        [HttpGet]
        public async Task<IActionResult> GetPedidos()
        {
            var pedidos = await _context.Pedidos
                .Select(p => new
                {
                    pedidoId = p.PedidoId,
                    mesaId = p.MesaId,
                    estado = p.Estado,
                    fecha = p.Fecha,
                    items = p.Detalles.Select(d => new
                    {
                        producto = d.Producto.Nombre,
                        cantidad = d.Cantidad,
                        precio = d.Precio
                    }),
                    total = p.Detalles.Sum(d => d.Cantidad * d.Precio)
                })
                .OrderByDescending(p => p.fecha)
                .ToListAsync();

            return Ok(pedidos);
        }

        // =========================
        // PUT: Cambiar Estado Pedido
        // =========================
        [HttpPut("{id}/estado")]
        public async Task<IActionResult> CambiarEstado(int id, [FromBody] string estado)
        {
            var pedido = await _context.Pedidos.FindAsync(id);

            if (pedido == null)
                return NotFound();

            pedido.Estado = estado;
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}