package br.cefetmg.quadrafacil.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import br.cefetmg.quadrafacil.model.Mensagem;

@Repository
public interface MensagemRepository extends JpaRepository<Mensagem, String> {

    List<Mensagem> findByConversaIdOrderByCriadoEmAsc(String conversaId);

    List<Mensagem> findBySolicitacaoId(String solicitacaoId);

    @Transactional
    @Modifying
    @Query("UPDATE Mensagem m SET m.lida = true " +
           "WHERE m.conversaId = :conversaId " +
           "AND m.remetenteId <> :usuarioId " +
           "AND m.lida = false")
    void marcarComoLidas(
        @Param("conversaId") String conversaId,
        @Param("usuarioId") String usuarioId
    );
}