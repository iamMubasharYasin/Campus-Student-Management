
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using StudentManagement.API.Models;
using StudentManagement.API.Services;

namespace StudentManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class StudentsController : ControllerBase
{
    private readonly StudentService _studentService;

    public StudentsController(StudentService studentService)
    {
        _studentService = studentService;
    }

    // GET: api/students
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var students = await _studentService.GetAllAsync();

        return Ok(students);
    }

    // GET: api/students/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(string id)
    {
        if (!ObjectId.TryParse(id, out _))
            return BadRequest("Invalid student ID.");

        var student = await _studentService.GetByIdAsync(id);

        if (student == null)
            return NotFound("Student not found.");

        return Ok(student);
    }

    // POST: api/students
    [HttpPost]
    public async Task<IActionResult> Create(Student student)
    {
        await _studentService.CreateAsync(student);

        return CreatedAtAction(
            nameof(GetById),
            new { id = student.Id },
            student);
    }

    // PUT: api/students/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
        string id, Student student)
    {
        if (!ObjectId.TryParse(id, out _))
            return BadRequest("Invalid student ID.");

        var updated = await _studentService.UpdateAsync(
            id, student);

        if (!updated)
            return NotFound("Student not found.");

        return NoContent();
    }

    // DELETE: api/students/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        if (!ObjectId.TryParse(id, out _))
            return BadRequest("Invalid student ID.");

        var deleted = await _studentService.DeleteAsync(id);

        if (!deleted)
            return NotFound("Student not found.");

        return NoContent();
    }
}
