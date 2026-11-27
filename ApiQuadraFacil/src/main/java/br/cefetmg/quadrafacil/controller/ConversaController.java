package br.cefetmg.quadrafacil.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import br.cefetmg.quadrafacil.model.Conversa;
import br.cefetmg.quadrafacil.repository.ConversaRepository;

@RestController
@RequestMapping("/api/v1/conversas")
@CrossOrigin(origins = "*")
public class ConversaController {

    private final ConversaRepository repository;

    public ConversaController(ConversaRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/usuario/{usuarioId}")
    public List<Conversa> listarPorUsuario(@PathVariable String usuarioId) {
        return repository.listarVisiveisPorUsuario(usuarioId);
    }

    @GetMapping("/{id}")
    public Conversa buscarPorId(@PathVariable String id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Conversa não encontrada"
            ));
    }

    @PostMapping("/iniciar")
    public Conversa iniciar(@RequestBody Map<String, String> body) {

        String usuario1Id = body.get("usuario1Id");
        String usuario2Id = body.get("usuario2Id");

        Conversa conversa = repository.buscarEntreUsuarios(
            usuario1Id, usuario2Id
        ).orElseGet(() -> {
            Conversa nova = new Conversa();
            nova.setUsuario1Id(usuario1Id);
            nova.setUsuario2Id(usuario2Id);
            return nova;
        });

        // Reexibe a conversa para quem a iniciou.
        if (usuario1Id.equals(conversa.getUsuario1Id())) {
            conversa.setOcultaUsuario1(false);
        } else {
            conversa.setOcultaUsuario2(false);
        }

        return repository.save(conversa);
    }

    @PatchMapping("/{id}/ocultar")
    public Conversa ocultar(
        @PathVariable String id,
        @RequestBody Map<String, String> body
    ) {

        Conversa conversa = buscarPorId(id);
        String usuarioId = body.get("usuarioId");

        if (conversa.getUsuario1Id().equals(usuarioId)) {
            conversa.setOcultaUsuario1(true);
        } else if (conversa.getUsuario2Id().equals(usuarioId)) {
            conversa.setOcultaUsuario2(true);
        } else {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Usuário não pertence à conversa"
            );
        }

        return repository.save(conversa);
    }
}