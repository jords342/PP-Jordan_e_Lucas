package br.cefetmg.quadrafacil.controller;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import br.cefetmg.quadrafacil.repository.*;

@RestController
@RequestMapping("/api/v1/favoritos")
@CrossOrigin(origins = "*")
public class FavoritoController {
    private final FavoritoRepository repository;
    private final UsuarioRepository usuarioRepository;
    private final QuadraRepository quadraRepository;
    public FavoritoController(FavoritoRepository repository, UsuarioRepository usuarioRepository, QuadraRepository quadraRepository) {
        this.repository = repository;
        this.usuarioRepository = usuarioRepository;
        this.quadraRepository = quadraRepository;
    }
    @GetMapping("/{usuarioId}")
    public List<String> listar(@PathVariable String usuarioId) {
        return repository.listarIds(usuarioId);
    }
    @PutMapping("/{usuarioId}/{quadraId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void favoritar(@PathVariable String usuarioId, @PathVariable String quadraId) {
        if (!usuarioRepository.existsById(usuarioId))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado");
        if (!quadraRepository.existsById(quadraId))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Quadra não encontrada");
        repository.favoritar(UUID.randomUUID().toString(), usuarioId, quadraId);
    }
    @DeleteMapping("/{usuarioId}/{quadraId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void desfavoritar(@PathVariable String usuarioId, @PathVariable String quadraId) {
        repository.desfavoritar(usuarioId, quadraId);
    }
}
