using StudentManagement.API.Services;
using Scalar.AspNetCore;
using MongoDB.Bson;
using MongoDB.Driver;
using Microsoft.Extensions.Options;
using StudentManagement.API.Settings;

var builder = WebApplication.CreateBuilder(args);

// Register controllers and OpenAPI
builder.Services.AddControllers();
builder.Services.AddOpenApi();

// Register MongoDB settings
builder.Services.Configure<MongoDBSettings>(
    builder.Configuration.GetSection("MongoDB"));

// Register MongoDB client
builder.Services.AddSingleton<IMongoClient>(sp =>
{
    var settings = sp
        .GetRequiredService<IOptions<MongoDBSettings>>()
        .Value;

    return new MongoClient(settings.ConnectionString);
});

// Register MongoDB database
builder.Services.AddSingleton<IMongoDatabase>(sp =>
{
    var settings = sp
        .GetRequiredService<IOptions<MongoDBSettings>>()
        .Value;

    var client = sp.GetRequiredService<IMongoClient>();

    return client.GetDatabase(settings.DatabaseName);
});
builder.Services.AddScoped<StudentService>();
var app = builder.Build();

// Configure development environment
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();

    // Temporary MongoDB connection test
    app.MapGet("/test-mongodb", async (IMongoDatabase database) =>
    {
        await database.RunCommandAsync<BsonDocument>(
            new BsonDocument("ping", 1));

        return Results.Ok(new
        {
            message = "MongoDB connected successfully!"
        });
    });
}

app.UseHttpsRedirection();
app.UseDefaultFiles();
app.UseStaticFiles();

app.UseAuthorization();

app.MapControllers();

app.Run();
