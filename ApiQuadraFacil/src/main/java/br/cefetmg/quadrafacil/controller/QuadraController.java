package br.cefetmg.quadrafacil.controller;

import java.time.LocalDate;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import br.cefetmg.quadrafacil.model.Quadra;
import br.cefetmg.quadrafacil.model.Equipamento;
import br.cefetmg.quadrafacil.repository.DisponibilidadeRepository;
import br.cefetmg.quadrafacil.repository.QuadraRepository;

@RestController
@RequestMapping("/api/v1/quadras")
@CrossOrigin(origins = "*")
public class QuadraController {

    private final QuadraRepository repository;
    private final DisponibilidadeRepository disponibilidadeRepository;

    public QuadraController(
            QuadraRepository repository,
            DisponibilidadeRepository disponibilidadeRepository) {

        this.repository = repository;
        this.disponibilidadeRepository = disponibilidadeRepository;
    }

    @GetMapping("")
    public List<Quadra> getAll() {
        return repository.findAll();
    }

    @PatchMapping("/{id}/situacao")
    public Quadra alterarSituacao(
            @PathVariable String id,
            @RequestBody Map<String, String> body) {

        Quadra quadra = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Quadra não encontrada"
            ));

        quadra.setSituacao(
            Quadra.Situacao.valueOf(body.get("situacao"))
        );

        return repository.save(quadra);
    }

    @GetMapping("/{id}")
    public Quadra getById(@PathVariable String id) {

        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Quadra não encontrada"
            ));
    }

    @GetMapping("/proprietario/{proprietarioId}")
    public List<Quadra> getByProprietario(
            @PathVariable String proprietarioId) {

        return repository.findByProprietarioId(proprietarioId);
    }

    @GetMapping("/buscar")
    public List<Quadra> buscar(@RequestParam String texto) {

        return repository.buscarPorTexto(texto);
    }

    @GetMapping("/situacao/{situacao}")
    public List<Quadra> getBySituacao(
            @PathVariable Quadra.Situacao situacao) {

        return repository.findBySituacao(situacao);
    }

    // ===== Criar quadra =====

    @PostMapping("")
    public Quadra criar(@RequestBody Quadra quadra) {

        quadra.setIdQuadra(null);

        validarEquipamentos(quadra);

        return repository.save(quadra);
    }

    // ===== Alterar quadra =====

    @PutMapping("")
    @Transactional
    public Quadra alterar(@RequestBody Quadra quadra) {

        if (quadra.getIdQuadra() == null ||
            quadra.getIdQuadra().isEmpty()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "idQuadra é obrigatório"
            );
        }

        Quadra quadraAntiga = repository
            .findById(quadra.getIdQuadra())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Quadra não encontrada"
            ));

        boolean expedienteMudou =
            !java.util.Objects.equals(
                quadraAntiga.getHoraAbertura(),
                quadra.getHoraAbertura()
            ) ||
            !java.util.Objects.equals(
                quadraAntiga.getHoraFechamento(),
                quadra.getHoraFechamento()
            );

        validarEquipamentos(quadra);

        Quadra salva = repository.save(quadra);

        if (expedienteMudou) {

            disponibilidadeRepository.limparExcecoesAPartirDe(
                salva.getIdQuadra(),
                LocalDate.now().toString()
            );
        }

        return salva;
    }

    @GetMapping("/pendentes")
    public List<Quadra> getPendentes() {

        return repository.findBySituacao(
            Quadra.Situacao.PENDENTE
        );
    }

    @GetMapping("/ativas")
    public List<Quadra> getAtivas() {

        return repository.findBySituacao(
            Quadra.Situacao.ATIVA
        );
    }

    // ===== Excluir quadra =====

    @DeleteMapping("/{id}")
    public Quadra excluir(@PathVariable String id) {

        Quadra quadra = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Quadra não encontrada"
            ));

        repository.deleteById(id);

        return quadra;
    }

    // ===== Validação dos equipamentos =====

    private void validarEquipamentos(Quadra quadra) {

        if (quadra.getEquipamentos() == null) {
            quadra.setEquipamentos(new ArrayList<>());
        }

        Set<String> ids = new HashSet<>();

        for (Equipamento equipamento : quadra.getEquipamentos()) {

            // Valida o nome

            if (equipamento == null ||
                equipamento.getNome() == null ||
                equipamento.getNome().trim().isEmpty() ||
                equipamento.getNome().trim().length() > 100) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Nome de equipamento inválido"
                );
            }

            equipamento.setNome(
                equipamento.getNome().trim()
            );

            // Gera o ID dos novos equipamentos

            if (equipamento.getIdEquipamento() == null ||
                equipamento.getIdEquipamento().isEmpty()) {

                equipamento.setIdEquipamento(
                    UUID.randomUUID().toString()
                );
            }

            // Impede IDs duplicados

            if (!ids.add(equipamento.getIdEquipamento())) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Equipamento duplicado"
                );
            }

            // Equipamentos inclusos não possuem custo adicional

            if (equipamento.isIncluso()) {

                equipamento.setPrecoAluguel(BigDecimal.ZERO);

            } else {

                BigDecimal preco = equipamento.getPrecoAluguel();

                if (preco == null ||
                    preco.compareTo(BigDecimal.ZERO) <= 0 ||
                    preco.compareTo(new BigDecimal("999999.99")) > 0 ||
                    preco.stripTrailingZeros().scale() > 2) {

                    throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Preço de equipamento inválido"
                    );
                }
            }
        }
    }
}