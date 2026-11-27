package br.cefetmg.quadrafacil.controller;

import java.util.List;
import java.util.Map;
import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import br.cefetmg.quadrafacil.model.Mensagem;
import br.cefetmg.quadrafacil.model.Conversa;
import br.cefetmg.quadrafacil.repository.MensagemRepository;
import br.cefetmg.quadrafacil.repository.ConversaRepository;

@RestController
@RequestMapping("/api/v1/mensagens")
@CrossOrigin(origins = "*")
public class MensagemController {

    private final MensagemRepository repository;
    private final ConversaRepository conversaRepository;

    public MensagemController(
        MensagemRepository repository,
        ConversaRepository conversaRepository
    ) {
        this.repository = repository;
        this.conversaRepository = conversaRepository;
    }

    @GetMapping("/conversa/{conversaId}")
    public List<Mensagem> listarPorConversa(@PathVariable String conversaId) {
        return repository.findByConversaIdOrderByCriadoEmAsc(conversaId);
    }

    @Transactional
    @PostMapping("")
    public Mensagem enviar(@RequestBody Mensagem mensagem) {

        Conversa conversa = buscarConversa(mensagem.getConversaId());

        verificarParticipante(conversa, mensagem.getRemetenteId());

        if (mensagem.getTexto() == null || mensagem.getTexto().isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Mensagem vazia"
            );
        }

        mensagem.setIdMensagem(null);
        mensagem.setCriadoEm(LocalDateTime.now().toString());
        mensagem.setTipoMensagem("TEXTO");
        mensagem.setSolicitacaoId(null);
        mensagem.setStatusSolicitacao(null);
        mensagem.setLida(false);
        mensagem.setExcluida(false);

        // Uma nova mensagem torna a conversa visível novamente.
        conversa.setOcultaUsuario1(false);
        conversa.setOcultaUsuario2(false);

        conversaRepository.save(conversa);

        return repository.save(mensagem);
    }

    @PatchMapping("/conversa/{conversaId}/lidas")
    public void marcarComoLidas(
        @PathVariable String conversaId,
        @RequestBody Map<String, String> body
    ) {
        String usuarioId = body.get("usuarioId");

        Conversa conversa = buscarConversa(conversaId);

        verificarParticipante(conversa, usuarioId);

        repository.marcarComoLidas(conversaId, usuarioId);
    }

    @PatchMapping("/{id}/excluir")
    public Mensagem excluir(
        @PathVariable String id,
        @RequestBody Map<String, String> body
    ) {

        Mensagem mensagem = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Mensagem não encontrada"
            ));

        String usuarioId = body.get("usuarioId");

        if (!mensagem.getRemetenteId().equals(usuarioId)) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Mensagem de outro usuário"
            );
        }

        if ("PEDIDO_ALUGUEL".equals(mensagem.getTipoMensagem())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Não é possível excluir pedidos"
            );
        }

        mensagem.setExcluida(true);
        mensagem.setTexto("Mensagem apagada");

        return repository.save(mensagem);
    }

    private Conversa buscarConversa(String id) {
        return conversaRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Conversa não encontrada"
            ));
    }

    private void verificarParticipante(Conversa conversa, String usuarioId) {
        if (!conversa.getUsuario1Id().equals(usuarioId)
            && !conversa.getUsuario2Id().equals(usuarioId)) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Usuário não pertence à conversa"
            );
        }
    }
}