package br.cefetmg.quadrafacil.controller;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.math.BigDecimal;
import java.text.NumberFormat;

import java.util.List;
import java.util.Map;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Set;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import br.cefetmg.quadrafacil.model.Conversa;
import br.cefetmg.quadrafacil.model.Disponibilidade;
import br.cefetmg.quadrafacil.model.Mensagem;
import br.cefetmg.quadrafacil.model.Quadra;
import br.cefetmg.quadrafacil.model.SolicitacaoAluguel;
import br.cefetmg.quadrafacil.model.Equipamento;
import br.cefetmg.quadrafacil.model.EquipamentoSolicitacao;

import br.cefetmg.quadrafacil.repository.ConversaRepository;
import br.cefetmg.quadrafacil.repository.DisponibilidadeRepository;
import br.cefetmg.quadrafacil.repository.MensagemRepository;
import br.cefetmg.quadrafacil.repository.QuadraRepository;
import br.cefetmg.quadrafacil.repository.SolicitacaoAluguelRepository;

@RestController
@RequestMapping("/api/v1/solicitacoes")
@CrossOrigin(origins = "*")
public class SolicitacaoAluguelController {

    private final SolicitacaoAluguelRepository repository;
    private final QuadraRepository quadraRepository;
    private final ConversaRepository conversaRepository;
    private final MensagemRepository mensagemRepository;
    private final DisponibilidadeRepository disponibilidadeRepository;

    public SolicitacaoAluguelController(
            SolicitacaoAluguelRepository repository,
            QuadraRepository quadraRepository,
            ConversaRepository conversaRepository,
            MensagemRepository mensagemRepository,
            DisponibilidadeRepository disponibilidadeRepository) {

        this.repository = repository;
        this.quadraRepository = quadraRepository;
        this.conversaRepository = conversaRepository;
        this.mensagemRepository = mensagemRepository;
        this.disponibilidadeRepository = disponibilidadeRepository;
    }

    // ===== Buscar solicitação =====

    @GetMapping("/{id}")
    public SolicitacaoAluguel buscarPorId(
            @PathVariable String id) {

        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Solicitação não encontrada"
            ));
    }

    // ===== Histórico de aluguéis realizados =====

    @GetMapping("/solicitante/{solicitanteId}")
    public List<SolicitacaoAluguel> listarPorSolicitante(
            @PathVariable String solicitanteId) {

        return repository.findBySolicitanteId(solicitanteId);
    }

    // ===== Histórico de aluguéis recebidos =====

    @GetMapping("/dono/{donoId}")
    public List<SolicitacaoAluguel> listarPorDono(
            @PathVariable String donoId) {

        return repository.findByDonoId(donoId);
    }

    // ===== Criar solicitação de aluguel =====

    @PostMapping("")
    @Transactional
    public SolicitacaoAluguel criar(
            @RequestBody Map<String, Object> body) {

        String quadraId = (String) body.get("quadraId");
        String solicitanteId = (String) body.get("solicitanteId");
        String data = (String) body.get("data");
        String mensagemTexto = (String) body.get("mensagem");

        Integer hora;
        LocalDate dataInformada;

        try {

            hora = Integer.valueOf(
                String.valueOf(body.get("hora"))
            );

            dataInformada = LocalDate.parse(data);

        } catch (Exception e) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Data ou horário inválido"
            );
        }

        if (hora < 0 || hora > 23 ||
            solicitanteId == null || solicitanteId.isEmpty() ||
            quadraId == null || quadraId.isEmpty()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Dados da solicitação inválidos"
            );
        }

        Quadra quadra = quadraRepository.findById(quadraId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Quadra não encontrada"
            ));

        // Verifica se a quadra está ativa

        if (quadra.getSituacao() != Quadra.Situacao.ATIVA) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Quadra indisponível"
            );
        }

        // Impede o aluguel da própria quadra

        if (quadra.getProprietarioId().equals(solicitanteId)) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Você não pode alugar sua própria quadra"
            );
        }

        // Impede solicitações para datas passadas

        if (dataInformada.isBefore(LocalDate.now())) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Não é possível solicitar aluguel para datas passadas"
            );
        }

        // Verifica se já existe uma solicitação aceita

        List<SolicitacaoAluguel> aceitas =
            repository.findByQuadraIdAndDataAndHoraAndStatus(
                quadraId, data, hora, "ACEITA"
            );

        if (!aceitas.isEmpty()) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Esse horário já foi reservado"
            );
        }

        // Verifica a disponibilidade do horário

        validarDisponibilidade(quadra, data, hora);

        // ===== Equipamentos selecionados =====

        Set<String> idsSelecionados = new HashSet<>();

        Object valorIds = body.get("equipamentosIds");

        if (valorIds != null) {

            if (!(valorIds instanceof List<?>)) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Lista de equipamentos inválida"
                );
            }

            for (Object id : (List<?>) valorIds) {

                if (!(id instanceof String)) {

                    throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Identificador de equipamento inválido"
                    );
                }

                idsSelecionados.add((String) id);
            }
        }

        // ===== Valores contratados =====

        BigDecimal valorQuadra = quadra.getPrecoAluguel();

        if (valorQuadra == null ||
            valorQuadra.compareTo(BigDecimal.ZERO) <= 0) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Preço da quadra inválido"
            );
        }

        BigDecimal valorEquipamentos = BigDecimal.ZERO;

        List<EquipamentoSolicitacao> equipamentosContratados =
            new ArrayList<>();

        Set<String> idsEncontrados = new HashSet<>();

        // Inclui automaticamente os equipamentos gratuitos
        // e os equipamentos adicionais selecionados.

        if (quadra.getEquipamentos() != null) {

            for (Equipamento equipamento : quadra.getEquipamentos()) {

                boolean selecionado = idsSelecionados.contains(
                    equipamento.getIdEquipamento()
                );

                if (selecionado) {

                    idsEncontrados.add(
                        equipamento.getIdEquipamento()
                    );
                }

                if (!equipamento.isIncluso() && !selecionado) {
                    continue;
                }

                BigDecimal preco = equipamento.isIncluso()
                    ? BigDecimal.ZERO
                    : equipamento.getPrecoAluguel();

                if (preco == null ||
                    (!equipamento.isIncluso() &&
                    preco.compareTo(BigDecimal.ZERO) <= 0)) {

                    throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Preço de equipamento inválido"
                    );
                }

                EquipamentoSolicitacao item =
                    new EquipamentoSolicitacao();

                item.setEquipamentoId(
                    equipamento.getIdEquipamento()
                );

                item.setNomeEquipamento(
                    equipamento.getNome()
                );

                item.setIncluso(
                    equipamento.isIncluso()
                );

                item.setPrecoContratado(preco);

                equipamentosContratados.add(item);

                valorEquipamentos =
                    valorEquipamentos.add(preco);
            }
        }

        // Impede equipamentos inexistentes ou de outras quadras

        if (!idsEncontrados.containsAll(idsSelecionados)) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Um equipamento selecionado não está mais disponível"
            );
        }

        // Calcula o valor total no backend

        BigDecimal valorTotal =
            valorQuadra.add(valorEquipamentos);

        if (valorTotal.compareTo(
                new BigDecimal("9999999999.99")) > 0) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Valor total excede o limite permitido"
            );
        }

        // ===== Salva a solicitação =====

        SolicitacaoAluguel solicitacao =
            new SolicitacaoAluguel();

        solicitacao.setQuadraId(quadraId);
        solicitacao.setSolicitanteId(solicitanteId);
        solicitacao.setDonoId(quadra.getProprietarioId());
        solicitacao.setData(data);
        solicitacao.setHora(hora);
        solicitacao.setMensagem(mensagemTexto);
        solicitacao.setStatus("PENDENTE");

        // Registra permanentemente os valores

        solicitacao.setValorQuadra(valorQuadra);
        solicitacao.setValorEquipamentos(valorEquipamentos);
        solicitacao.setValorTotal(valorTotal);
        solicitacao.setEquipamentos(equipamentosContratados);

        SolicitacaoAluguel salva =
            repository.save(solicitacao);

        // ===== Cria ou reaproveita a conversa =====

        Conversa conversa = conversaRepository
            .buscarEntreUsuarios(
                solicitanteId,
                quadra.getProprietarioId()
            )
            .orElseGet(() -> {

                Conversa nova = new Conversa();

                nova.setUsuario1Id(solicitanteId);
                nova.setUsuario2Id(quadra.getProprietarioId());

                return conversaRepository.save(nova);
            });

        // ===== Formata a mensagem de aluguel =====

        NumberFormat moeda = NumberFormat.getCurrencyInstance(
            Locale.forLanguageTag("pt-BR")
        );

        String horaFormatada =
            String.format("%02d:00", hora);

        String horaFinalFormatada =
            String.format("%02d:00", (hora + 1) % 24);

        String dataFormatada = dataInformada.format(
            java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy")
        );

        StringBuilder texto = new StringBuilder();

        texto.append(quadra.getNome())
            .append("\n")
            .append(dataFormatada)
            .append(" · ")
            .append(horaFormatada)
            .append(" às ")
            .append(horaFinalFormatada)
            .append("\n\n");

        texto.append("Aluguel da quadra: ")
            .append(moeda.format(valorQuadra))
            .append("\n");

        // Equipamentos inclusos

        if (equipamentosContratados.stream()
            .anyMatch(EquipamentoSolicitacao::isIncluso)) {

            texto.append("\nEquipamentos inclusos:\n");

            for (EquipamentoSolicitacao item :
                    equipamentosContratados) {

                if (item.isIncluso()) {

                    texto.append("• ")
                        .append(item.getNomeEquipamento())
                        .append("\n");
                }
            }
        }

        // Equipamentos adicionais

        if (equipamentosContratados.stream()
            .anyMatch(item -> !item.isIncluso())) {

            texto.append("\nEquipamentos adicionais:\n");

            for (EquipamentoSolicitacao item :
                    equipamentosContratados) {

                if (!item.isIncluso()) {

                    texto.append("• ")
                        .append(item.getNomeEquipamento())
                        .append(" — ")
                        .append(
                            moeda.format(item.getPrecoContratado())
                        )
                        .append("\n");
                }
            }
        }

        texto.append("\nTotal de equipamentos: ")
            .append(moeda.format(valorEquipamentos));

        texto.append("\nValor total: ")
            .append(moeda.format(valorTotal));

        // Mensagem opcional do solicitante

        if (mensagemTexto != null &&
            !mensagemTexto.trim().isEmpty()) {

            texto.append("\n\nMensagem: ")
                .append(mensagemTexto.trim());
        }

        // ===== Salva a mensagem no chat =====

        Mensagem mensagem = new Mensagem();

        mensagem.setConversaId(conversa.getIdConversa());
        mensagem.setRemetenteId(solicitanteId);
        mensagem.setTexto(texto.toString());
        mensagem.setTipoMensagem("PEDIDO_ALUGUEL");
        mensagem.setSolicitacaoId(salva.getIdSolicitacao());
        mensagem.setStatusSolicitacao("PENDENTE");

        mensagemRepository.save(mensagem);

        return salva;
    }

    // ===== Aceitar solicitação =====

    @PatchMapping("/{id}/aceitar")
    @Transactional
    public SolicitacaoAluguel aceitar(
            @PathVariable String id,
            @RequestBody Map<String, String> body) {

        String usuarioId = body.get("usuarioId");

        SolicitacaoAluguel solicitacao =
            buscarEOValidar(id);

        if (!solicitacao.getDonoId().equals(usuarioId)) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Apenas o dono pode aceitar a solicitação"
            );
        }

        if (!"PENDENTE".equals(solicitacao.getStatus())) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Essa solicitação já foi respondida"
            );
        }

        if (LocalDate.parse(solicitacao.getData())
            .isBefore(LocalDate.now())) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "A data da solicitação já passou"
            );
        }

        // Verifica se a quadra continua ativa

        Quadra quadra = quadraRepository
            .findById(solicitacao.getQuadraId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Quadra não encontrada"
            ));

        if (quadra.getSituacao() != Quadra.Situacao.ATIVA) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "A quadra não está mais ativa"
            );
        }

        // Verifica se outra solicitação já foi aceita

        List<SolicitacaoAluguel> aceitas =
            repository.findByQuadraIdAndDataAndHoraAndStatus(
                solicitacao.getQuadraId(),
                solicitacao.getData(),
                solicitacao.getHora(),
                "ACEITA"
            );

        if (!aceitas.isEmpty()) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Outro pedido já reservou esse horário"
            );
        }

        validarDisponibilidade(
            quadra,
            solicitacao.getData(),
            solicitacao.getHora()
        );

        // Aceita a solicitação sem recalcular os preços

        solicitacao.setStatus("ACEITA");

        solicitacao.setRespondidoEm(
            LocalDateTime.now().toString()
        );

        SolicitacaoAluguel salva =
            repository.save(solicitacao);

        // Marca o horário como alugado

        Disponibilidade disp = disponibilidadeRepository
            .findByQuadraIdAndDataAndHora(
                solicitacao.getQuadraId(),
                solicitacao.getData(),
                solicitacao.getHora()
            )
            .orElseGet(() -> {

                Disponibilidade nova = new Disponibilidade();

                nova.setQuadraId(solicitacao.getQuadraId());
                nova.setData(solicitacao.getData());
                nova.setHora(solicitacao.getHora());

                return nova;
            });

        disp.setStatus(Disponibilidade.Status.ALUGADO);

        disponibilidadeRepository.save(disp);

        // Atualiza a mensagem no chat

        atualizarMensagemDaSolicitacao(
            salva.getIdSolicitacao(),
            "ACEITA"
        );

        return salva;
    }

    // ===== Recusar solicitação =====

    @PatchMapping("/{id}/recusar")
    @Transactional
    public SolicitacaoAluguel recusar(
            @PathVariable String id,
            @RequestBody Map<String, String> body) {

        String usuarioId = body.get("usuarioId");

        SolicitacaoAluguel solicitacao =
            buscarEOValidar(id);

        if (!solicitacao.getDonoId().equals(usuarioId)) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Apenas o dono pode recusar a solicitação"
            );
        }

        if (!"PENDENTE".equals(solicitacao.getStatus())) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Essa solicitação já foi respondida"
            );
        }

        solicitacao.setStatus("RECUSADA");

        solicitacao.setRespondidoEm(
            LocalDateTime.now().toString()
        );

        SolicitacaoAluguel salva =
            repository.save(solicitacao);

        atualizarMensagemDaSolicitacao(
            salva.getIdSolicitacao(),
            "RECUSADA"
        );

        return salva;
    }

    // ===== Cancelar solicitação =====

    @PatchMapping("/{id}/cancelar")
    @Transactional
    public SolicitacaoAluguel cancelar(
            @PathVariable String id,
            @RequestBody Map<String, String> body) {

        String usuarioId = body.get("usuarioId");

        SolicitacaoAluguel solicitacao =
            buscarEOValidar(id);

        if (!solicitacao.getSolicitanteId().equals(usuarioId)) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Apenas quem pediu pode cancelar a solicitação"
            );
        }

        if (!"PENDENTE".equals(solicitacao.getStatus())) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Só é possível cancelar pedidos pendentes"
            );
        }

        solicitacao.setStatus("CANCELADA");

        solicitacao.setRespondidoEm(
            LocalDateTime.now().toString()
        );

        SolicitacaoAluguel salva =
            repository.save(solicitacao);

        atualizarMensagemDaSolicitacao(
            salva.getIdSolicitacao(),
            "CANCELADA"
        );

        return salva;
    }

    // ===== Métodos auxiliares =====

    private SolicitacaoAluguel buscarEOValidar(String id) {

        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Solicitação não encontrada"
            ));
    }

    private void validarDisponibilidade(
            Quadra quadra,
            String data,
            Integer hora) {

        Disponibilidade disponibilidade =
            disponibilidadeRepository
                .findByQuadraIdAndDataAndHora(
                    quadra.getIdQuadra(),
                    data,
                    hora
                )
                .orElse(null);

        int abertura = quadra.getHoraAbertura();
        int fechamento = quadra.getHoraFechamento();

        boolean dentroExpediente;

        if (abertura == fechamento) {

            dentroExpediente = false;

        } else if (abertura < fechamento) {

            dentroExpediente =
                hora >= abertura &&
                hora < fechamento;

        } else {

            dentroExpediente =
                hora >= abertura ||
                hora < fechamento;
        }

        boolean horarioLivre = disponibilidade != null
            ? disponibilidade.getStatus() ==
                Disponibilidade.Status.LIVRE
            : dentroExpediente;

        if (!horarioLivre) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Horário indisponível"
            );
        }
    }

    private void atualizarMensagemDaSolicitacao(
            String solicitacaoId,
            String novoStatus) {

        List<Mensagem> todas =
            mensagemRepository.findAll();

        for (Mensagem mensagem : todas) {

            if (solicitacaoId.equals(
                    mensagem.getSolicitacaoId())) {

                mensagem.setStatusSolicitacao(novoStatus);

                mensagemRepository.save(mensagem);
            }
        }
    }
}