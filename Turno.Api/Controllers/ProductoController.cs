using Microsoft.AspNetCore.Mvc;
using Turno.Application.Interfaces;
using Turno.Domain.Entities;
using Turno.Infrastructure.Persistence;

namespace Turno.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductoController : ControllerBase
    {
        private readonly IProductoRepository _repository;
        private readonly TurnoDbContext _context;

        public ProductoController(
            IProductoRepository repository,
            TurnoDbContext context)
        {
            _repository = repository;
            _context = context;
        }

        // =========================
        // GET ALL
        // =========================
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var productos = await _repository.GetAllAsync();
            return Ok(productos);
        }

        // =========================
        // GET BY ID
        // =========================
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var producto = await _repository.GetByIdAsync(id);

            if (producto == null)
                return NotFound();

            return Ok(producto);
        }

        // =========================
        // CREATE NORMAL
        // =========================
        [HttpPost]
        public async Task<IActionResult> Create(Producto producto)
        {
            await _repository.AddAsync(producto);
            await _repository.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById), new { id = producto.Id }, producto);
        }

        // =========================
        // CREATE WITH IMAGE
        // =========================
        [HttpPost("crear-con-imagen")]
        public async Task<IActionResult> CrearConImagen(
            [FromForm] string nombre,
            [FromForm] decimal precio,
            [FromForm] string descripcion,
            [FromForm] IFormFile imagen)
        {
            if (imagen == null || imagen.Length == 0)
                return BadRequest("Imagen requerida");

            // Validación básica
            var extensionesPermitidas = new[] { ".jpg", ".jpeg", ".png" };
            var extension = Path.GetExtension(imagen.FileName).ToLower();

            if (!extensionesPermitidas.Contains(extension))
                return BadRequest("Formato no permitido");

            // Carpeta
            var folderPath = Path.Combine(
                Directory.GetCurrentDirectory(),
                "wwwroot/images"
            );

            if (!Directory.Exists(folderPath))
                Directory.CreateDirectory(folderPath);

            // Nombre único
            var fileName = Guid.NewGuid() + extension;
            var filePath = Path.Combine(folderPath, fileName);

            // Guardar archivo
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await imagen.CopyToAsync(stream);
            }

            // Crear producto
            var producto = new Producto
            {
                Nombre = nombre,
                Descripcion = descripcion,
                Precio = precio,
                ImagenUrl = "/images/" + fileName,
                Disponible = true,
                FechaCreacion = DateTime.UtcNow
            };

            _context.Productos.Add(producto);
            await _context.SaveChangesAsync();

            return Ok(producto);
        }

        // =========================
        // UPDATE
        // =========================
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, Producto producto)
        {
            var existing = await _repository.GetByIdAsync(id);

            if (existing == null)
                return NotFound();

            existing.Nombre = producto.Nombre;
            existing.Descripcion = producto.Descripcion;
            existing.Precio = producto.Precio;
            existing.ImagenUrl = producto.ImagenUrl;
            existing.Disponible = producto.Disponible;

            _repository.Update(existing);
            await _repository.SaveChangesAsync();

            return NoContent();
        }

        // =========================
        // DELETE
        // =========================
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var producto = await _repository.GetByIdAsync(id);

            if (producto == null)
                return NotFound();

            _repository.Delete(producto);
            await _repository.SaveChangesAsync();

            return NoContent();
        }
    }
}