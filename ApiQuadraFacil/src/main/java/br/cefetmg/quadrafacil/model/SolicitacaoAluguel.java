package br.cefetmg.quadrafacil.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;
import java.util.List;
import java.util.ArrayList;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.FetchType;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class SolicitacaoAluguel {

    @Id
    private String idSolicitacao;

    @Column(nullable = false)
    private String quadraId;

    @Column(nullable = false)
    private String solicitanteId;

    @Column(nullable = false)
    private String donoId;

    @Column(nullable = false)
    private String data;

    @Column(nullable = false)
    private Integer hora;

    @Column(columnDefinition = "TEXT")
    private String mensagem;

    @Column(nullable = false, length = 30)
    private String status;

    @Column(nullable = false)
    private String criadoEm;

    private String respondidoEm;

    // Valores contratados

    @Column(precision = 12, scale = 2)
    private BigDecimal valorQuadra;

    @Column(precision = 12, scale = 2)
    private BigDecimal valorEquipamentos;

    @Column(precision = 12, scale = 2)
    private BigDecimal valorTotal;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
        name = "equipamento_solicitacao",
        joinColumns = @JoinColumn(name = "solicitacao_id")
    )
    private List<EquipamentoSolicitacao> equipamentos =
        new ArrayList<>();

    @PrePersist
    public void prePersist() {

        if (this.idSolicitacao == null ||
            this.idSolicitacao.isEmpty()) {

            this.idSolicitacao = UUID.randomUUID().toString();
        }

        if (this.criadoEm == null || this.criadoEm.isEmpty()) {
            this.criadoEm = LocalDateTime.now().toString();
        }

        if (this.status == null || this.status.isEmpty()) {
            this.status = "PENDENTE";
        }

        if (this.equipamentos == null) {
            this.equipamentos = new ArrayList<>();
        }
    }
}