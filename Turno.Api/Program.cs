using Microsoft.EntityFrameworkCore;
using Turno.Infrastructure.Persistence;
using Turno.Application.Interfaces;
using Turno.Infrastructure.Repositories;

var builder = WebApplication.CreateBuilder(args);

// Agregar servicios
builder.Services.AddControllers();

// 1. REGISTRO DE SIGNALR (Agregado correctamente antes de builder.Build)
builder.Services.AddSignalR();

// Swagger / OpenAPI
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// DbContext (PostgreSQL)
builder.Services.AddDbContext<TurnoDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped<IProductoRepository, ProductoRepository>();

// Configuración de CORS adaptada para soportar WebSockets de SignalR en tiempo real
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        policy =>
        {
            policy.SetIsOriginAllowed(origin => true) // Requerido por SignalR en lugar de AllowAnyOrigin
                  .AllowAnyMethod()
                  .AllowAnyHeader()
                  .AllowCredentials(); // Permite el transporte de paquetes WebSocket en vivo
        });
});

var app = builder.Build();

// Middleware
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseStaticFiles();

app.UseHttpsRedirection();

app.UseCors("AllowAll");

app.UseAuthorization();

app.MapControllers();

// 2. MAPEO DEL HUB DE SIGNALR (Agregado aquí abajo en la sección de rutas)
app.MapHub<Turno.Api.Hubs.PedidoHub>("/pedidoHub");

app.Run();
