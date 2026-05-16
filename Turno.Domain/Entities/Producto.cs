namespace Turno.Domain.Entities
{
    public class Producto
    {
        public int Id { get; set; }

        public string Nombre { get; set; } = string.Empty;

        public string Descripcion { get; set; } 

        public decimal Precio { get; set; }

        public string ImagenUrl { get; set; } 

        public bool Disponible { get; set; } = true;

        public DateTime FechaCreacion { get; set; } = DateTime.UtcNow;

        public int Stock { get; set; } = 0;

        public bool ControlaStock { get; set; } = false;
    }
}