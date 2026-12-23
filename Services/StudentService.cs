
using Microsoft.Extensions.Options;
using MongoDB.Driver;
using StudentManagement.API.Models;
using StudentManagement.API.Settings;

namespace StudentManagement.API.Services;

public class StudentService
{
    private readonly IMongoCollection<Student> _students;

    // Constructor
    public StudentService(
        IMongoDatabase database,
        IOptions<MongoDBSettings> settings)
    {
        _students = database.GetCollection<Student>(
            settings.Value.CollectionName);
    }

    // GET: All students
    public async Task<List<Student>> GetAllAsync()
    {
        return await _students
            .Find(student => true)
            .ToListAsync();
    }

    // GET: Single student
    public async Task<Student?> GetByIdAsync(string id)
    {
        return await _students
            .Find(student => student.Id == id)
            .FirstOrDefaultAsync();
    }

    // CREATE: New student
    public async Task CreateAsync(Student student)
    {
        student.Id = null;
        await _students.InsertOneAsync(student);
    }

    // UPDATE: Existing student
    public async Task<bool> UpdateAsync(
        string id, Student student)
    {
        student.Id = id;

        var result = await _students.ReplaceOneAsync(
            s => s.Id == id, student);

        return result.MatchedCount > 0;
    }

    // DELETE: Existing student
    public async Task<bool> DeleteAsync(string id)
    {
        var result = await _students.DeleteOneAsync(
            student => student.Id == id);

        return result.DeletedCount > 0;
    }
}
