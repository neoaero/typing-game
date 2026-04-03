from flask import Blueprint, request, session, jsonify
from ..models import save_score, get_ranking

scores_bp = Blueprint('scores', __name__, url_prefix='/api/scores')


@scores_bp.route('', methods=['POST'])
def post_score():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': '로그인이 필요합니다.'}), 401

    data         = request.get_json(force=True, silent=True) or {}
    mode         = data.get('mode', '')          # 'a' | 'b'
    lang         = data.get('lang', '')          # 'ko' | 'en' | 'mix'
    score        = data.get('score')
    duration_sec = data.get('duration_sec')      # 모드 A 전용, 없으면 None

    if mode not in ('a', 'b') or lang not in ('ko', 'en', 'mix') or score is None:
        return jsonify({'error': '잘못된 요청입니다.'}), 400

    score_id = save_score(user_id, mode, lang, int(score), duration_sec)
    return jsonify({'id': score_id}), 201


@scores_bp.route('/ranking', methods=['GET'])
def ranking():
    mode  = request.args.get('mode', 'a')
    lang  = request.args.get('lang', 'ko')
    limit = min(int(request.args.get('limit', 10)), 50)

    rows = get_ranking(mode, lang, limit)
    return jsonify({'ranking': rows})
